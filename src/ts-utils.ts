import type * as tss from "typescript/lib/tsserverlibrary";

const PROBE_TYPES_PROPERTY = "_probeTypes";

export interface TypeAndContext {
  type: tss.Type;
  shouldQuote: boolean;
}

export function getProbeLiteralTypes(
  ts: typeof tss,
  typeChecker: tss.TypeChecker,
  type: tss.Type | undefined
): Set<string> | undefined {
  if (type == undefined) return;

  // Check if the type is assignable to `string`
  if (!typeChecker.isTypeAssignableTo(type, typeChecker.getStringType())) return;
  const probeProperties = typeChecker.getPropertyOfType(type, PROBE_TYPES_PROPERTY);
  if (!probeProperties) return;
  const probeTypes = typeChecker.getTypeOfSymbol(probeProperties);
  if (!probeTypes.isUnion()) return;

  const probeTypeNames = new Set<string>();

  for (const probeType of probeTypes.types) {
    if (typeChecker.isTupleType(probeType)) {
      const tupleType = probeType as tss.TupleTypeReference; // It is a tuple type, but oddly only has properties of an object type at runtime.
      const numberedProperties: tss.Symbol[] = tupleType
        .getProperties()
        .filter((value) => Number.isInteger(Number(value.name)));
      for (const property of numberedProperties) {
        const type = typeChecker.getTypeOfSymbol(property);
        if (type.isStringLiteral()) probeTypeNames.add(type.value);
      }
    }
  }

  return probeTypeNames;
}

export function getExpectedTypeAndContextAtPosition(
  ts: typeof tss,
  { node, previousNode }: { node: tss.Node; previousNode: tss.Node | undefined },
  typeChecker: tss.TypeChecker
): TypeAndContext {
  // ∥ - cursor position, where the node is
  if (previousNode == undefined) return { type: typeChecker.getAnyType(), shouldQuote: false };
  const parent = previousNode.parent;
  let expectedType: tss.Type | undefined;
  let shouldQuote: boolean = false;

  switch (parent.kind) {
    case ts.SyntaxKind.CallExpression:
    case ts.SyntaxKind.NewExpression: {
      // myFunction(∥)
      // new Factory(∥)
      const call = parent as tss.CallExpression | tss.NewExpression;
      if (!call.arguments) break;
      if (node.kind == ts.SyntaxKind.CloseParenToken) {
        // (something, something,∥), We are at the last argument
        expectedType = typeChecker.getContextualTypeForArgumentAtIndex(call, call.arguments.length);
        shouldQuote = true;
        break;
      }
      if (!ts.isExpression(node)) break;
      expectedType = typeChecker.getContextualType(node);
      break;
    }
    case ts.SyntaxKind.BinaryExpression: {
      // item = ∥, we are not inside of the string
      const binary = parent as tss.BinaryExpression;
      if (binary.right.getWidth() == 0 || node === binary.right) {
        expectedType = typeChecker.getContextualType(binary.right) ?? typeChecker.getTypeAtLocation(binary.left);
      }
      shouldQuote = node !== binary.right;
      break;
    }
    case ts.SyntaxKind.PropertyAssignment: {
      // const itemObj: {[key: string]: Item} = {item: ∥},
      const assignment = parent as tss.PropertyAssignment;
      if (assignment.initializer.getWidth() == 0 || node === assignment.initializer) {
        expectedType = typeChecker.getContextualType(assignment.initializer);
        shouldQuote = node !== assignment.initializer;
      }
      break;
    }
    case ts.SyntaxKind.ArrayLiteralExpression: {
      // const items: Item[] = [∥]
      // Brackets aren't quite expressions, but TS can also get contextual types from them.
      expectedType = typeChecker.getContextualType(previousNode as tss.Expression);
      shouldQuote = previousNode !== node;
      break;
    }
  }
  return { type: expectedType ?? typeChecker.getAnyType(), shouldQuote };
}
