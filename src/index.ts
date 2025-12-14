import type * as tss from "typescript/lib/tsserverlibrary";
import { getExpectedTypeAndContextAtPosition, getProbeLiteralTypes } from "./ts-utils";

export = ({ typescript: ts }: { typescript: typeof tss }) => {
  return {
    create(info: tss.server.PluginCreateInfo) {
      const logger = info.project.projectService.logger;
      const { languageService } = info;

      const languageServiceOverrides: Partial<tss.LanguageService> = {
        getCompletionsAtPosition(fileName, position, options, formatting) {
          let completions = languageService.getCompletionsAtPosition(fileName, position, options, formatting);
          const typeChecker = languageService.getProgram()?.getTypeChecker()!;
          const sourceFile = info.languageService.getProgram()?.getSourceFile(fileName);
          if (!sourceFile) return completions;
          const token = ts.getTokenAtPosition(sourceFile, position);
          const previousToken = ts.findPrecedingToken(position, sourceFile);
          const { type: expectedType, shouldQuote } = getExpectedTypeAndContextAtPosition(
            ts,
            { node: token, previousNode: previousToken },
            typeChecker
          );
          const probeLiteralTypes = getProbeLiteralTypes(ts, typeChecker, expectedType);
          if (probeLiteralTypes) {
            const entries: tss.CompletionEntry[] = [];
            probeLiteralTypes.forEach((literal) => {
              entries.push({
                kind: ts.ScriptElementKind.string,
                name: shouldQuote ? `"${literal}"` : literal,
                sortText: "0",
              });
            });
            return {
              isGlobalCompletion: false,
              isMemberCompletion: false,
              isNewIdentifierLocation: false,
              entries,
            };
          }

          return completions;
        },
      };

      const languageServiceProxy = new Proxy(languageService, {
        get(target, key: keyof tss.LanguageService) {
          return languageServiceOverrides[key] ?? target[key];
        },
      });

      return languageServiceProxy;
    },
  };
};
