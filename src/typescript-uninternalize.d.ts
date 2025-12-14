/**
 * Big thanks to cabralpinto's typescipt-yaml-plugin!
 * @license MIT
 * @see https://github.com/cabralpinto/typescript-yaml-plugin/blob/main/src/types.d.ts
 */

import "typescript/lib/tsserverlibrary";

declare module "typescript/lib/tsserverlibrary" {
  export function getTokenAtPosition(sourceFile: SourceFile, position: number): Node;
  export interface TypeChecker {
    getContextualTypeForArgumentAtIndex(call: CallLikeExpression, argIndex: number): Type | undefined;
  }
  export function findPrecedingToken(
    position: number,
    sourceFile: SourceFileLike,
    startNode: Node,
    excludeJsdoc?: boolean
  ): Node | undefined;
  export function findPrecedingToken(
    position: number,
    sourceFile: SourceFile,
    startNode?: Node,
    excludeJsdoc?: boolean
  ): Node | undefined;
  export function findPrecedingToken(
    position: number,
    sourceFile: SourceFileLike,
    startNode?: Node,
    excludeJsdoc?: boolean
  ): Node | undefined;
}
