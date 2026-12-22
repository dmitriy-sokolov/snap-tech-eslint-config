import type { Rule } from 'eslint';
import type { FunctionDeclaration, FunctionExpression, Node } from 'estree';

interface RangeNode {
  range?: [number, number];
}

interface AstLikeNode extends RangeNode {
  type?: string;
  name?: string;
  computed?: boolean;
  key?: AstLikeNode;
  property?: AstLikeNode;
  [key: string]: unknown;
}

interface TsFunctionNode {
  type: 'FunctionDeclaration' | 'FunctionExpression';
  id: (Node & RangeNode & { name: string }) | null;
  async?: boolean;
  generator?: boolean;
  typeParameters?: RangeNode | null;
  params: AstLikeNode[];
  returnType?: RangeNode | null;
  body: AstLikeNode;
  parent?: Node;
}

const IGNORED_EXPRESSION_PARENTS = new Set(['Property', 'MethodDefinition', 'PropertyDefinition']);
const OWN_THIS_SCOPES = new Set(['FunctionDeclaration', 'FunctionExpression', 'StaticBlock']);
const IGNORED_AST_KEYS = new Set(['parent', 'range', 'loc', 'tokens', 'comments']);

const hasThisParameter = (node: TsFunctionNode): boolean => {
  const firstParam = node.params[0];
  return firstParam?.type === 'Identifier' && firstParam.name === 'this';
};

const isIdentifierReference = (child: AstLikeNode, parent: AstLikeNode, key: string): boolean => {
  const isNonComputedProp = parent.type === 'MemberExpression' && key === 'property' && !parent.computed;
  const isNonComputedKey = (parent.type === 'Property' || parent.type === 'MethodDefinition')
    && key === 'key'
    && !parent.computed;
  return !isNonComputedProp && !isNonComputedKey;
};

const walkBody = (
  root: AstLikeNode,
  predicate: (node: AstLikeNode, parent: AstLikeNode, key: string) => boolean,
  stopAtOwnThisScope: boolean
): boolean => {
  const visit = (current: AstLikeNode, parent: AstLikeNode, parentKey: string): boolean => {
    let found = false;
    if (predicate(current, parent, parentKey)) {
      found = true;
    } else if (!stopAtOwnThisScope || !OWN_THIS_SCOPES.has(current.type ?? '')) {
      for (const [key, value] of Object.entries(current)) {
        if (!found && !IGNORED_AST_KEYS.has(key) && value && typeof value === 'object') {
          if (Array.isArray(value)) {
            for (const item of value) {
              if (!found && item && typeof item === 'object' && 'type' in item) {
                found = visit(item as AstLikeNode, current, key);
              }
            }
          } else if ('type' in value) {
            found = visit(value as AstLikeNode, current, key);
          }
        }
      }
    }
    return found;
  };

  return visit(root, root, '');
};

const usesDynamicBinding = (body: AstLikeNode): boolean =>
  walkBody(
    body,
    (node, parent, key) =>
      node.type === 'ThisExpression'
      || (node.type === 'Identifier' && node.name === 'arguments' && isIdentifierReference(node, parent, key)),
    true
  );

const referencesName = (body: AstLikeNode, name: string): boolean =>
  walkBody(
    body,
    (node, parent, key) =>
      node.type === 'Identifier' && node.name === name && isIdentifierReference(node, parent, key),
    false
  );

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
      const isDeclaration = node.type === 'FunctionDeclaration';
      const prefix = isDeclaration ? 'const ' : '';
      const namePart = isDeclaration && node.id?.name ? `${sliceNode(node.id)} = ` : '';
      const asyncPart = node.async ? 'async ' : '';
      const typeParams = sliceNode(node.typeParameters);
      const params = node.params.map((param) => sliceNode(param)).join(', ');
      const returnType = sliceNode(node.returnType);
      const body = sliceNode(node.body);

      return `${prefix}${namePart}${asyncPart}${typeParams}(${params})${returnType} => ${body}`;
    };

    const reportNode = (rawNode: FunctionDeclaration | FunctionExpression): void => {
      const node = rawNode as unknown as TsFunctionNode;
      const shouldSkip = Boolean(node.generator) || hasThisParameter(node) || usesDynamicBinding(node.body);
      if (!shouldSkip) {
        const isDefaultExportDecl = node.type === 'FunctionDeclaration'
          && node.parent?.type === 'ExportDefaultDeclaration';
        const isRecursiveNamedExpr = node.type === 'FunctionExpression'
          && Boolean(node.id?.name)
          && referencesName(node.body, node.id?.name ?? '');
        const canFix = !isDefaultExportDecl && !isRecursiveNamedExpr;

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
