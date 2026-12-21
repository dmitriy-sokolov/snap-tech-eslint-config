import type { Rule } from 'eslint';
import type { FunctionDeclaration, FunctionExpression, Node } from 'estree';

interface RangeNode {
  range?: [number, number];
}

interface TsFunctionNode {
  type: 'FunctionDeclaration' | 'FunctionExpression';
  id: (Node & RangeNode & { name: string }) | null;
  async?: boolean;
  generator?: boolean;
  typeParameters?: RangeNode | null;
  params: RangeNode[];
  returnType?: RangeNode | null;
  body: RangeNode;
  parent?: Node;
}

const IGNORED_EXPRESSION_PARENTS = new Set(['Property', 'MethodDefinition', 'PropertyDefinition']);

export const preferArrowFunctionRule: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    fixable: 'code',
    docs: {
      description: 'Enforce arrow functions instead of function declarations and function expressions',
    },
    schema: [],
    messages: {
      preferArrow: 'Use an arrow function instead of a function declaration or expression.',
    },
  },
  create(context) {
    const sourceCode = context.sourceCode;

    const sliceNode = (node: RangeNode | null | undefined): string =>
      node?.range ? sourceCode.text.slice(node.range[0], node.range[1]) : '';

    const buildArrowText = (node: TsFunctionNode): string => {
      const prefix = node.type === 'FunctionDeclaration' ? 'const ' : '';
      const namePart = node.id?.name ? `${sliceNode(node.id)} = ` : '';
      const asyncPart = node.async ? 'async ' : '';
      const typeParams = sliceNode(node.typeParameters);
      const params = node.params.map((param) => sliceNode(param)).join(', ');
      const returnType = sliceNode(node.returnType);
      const body = sliceNode(node.body);

      return `${prefix}${namePart}${asyncPart}${typeParams}(${params})${returnType} => ${body}`;
    };

    const reportNode = (rawNode: FunctionDeclaration | FunctionExpression): void => {
      const node = rawNode as unknown as TsFunctionNode;
      if (!node.generator) {
        const canFix = !(
          node.type === 'FunctionDeclaration'
          && node.parent?.type === 'ExportDefaultDeclaration'
        );

        context.report({
          node: rawNode,
          messageId: 'preferArrow',
          fix: canFix
            ? (fixer): Rule.Fix => fixer.replaceText(rawNode, buildArrowText(node))
            : undefined,
        });
      }
    };

    return {
      FunctionDeclaration: (node): void => {
        reportNode(node);
      },
      FunctionExpression: (node): void => {
        const parentType = (node as unknown as TsFunctionNode).parent?.type ?? '';
        if (!IGNORED_EXPRESSION_PARENTS.has(parentType)) {
          reportNode(node);
        }
      },
    };
  },
};
