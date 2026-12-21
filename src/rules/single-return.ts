import type { Rule } from 'eslint';
import type {
  ArrowFunctionExpression,
  BlockStatement,
  FunctionDeclaration,
  FunctionExpression,
  Node,
  ReturnStatement,
} from 'estree';

type FunctionNode = FunctionDeclaration | FunctionExpression | ArrowFunctionExpression;

const SKIPPED_KEYS = new Set(['parent', 'loc', 'range', 'tokens', 'comments']);

const isAstNode = (value: unknown): value is Node =>
  Boolean(value) && typeof value === 'object' && 'type' in (value as object);

const collectReturns = (body: BlockStatement): ReturnStatement[] => {
  const returns: ReturnStatement[] = [];

  const walk = (node: Node): void => {
    if (node.type === 'ReturnStatement') {
      returns.push(node);
    } else if (
      node === body
      || (node.type !== 'FunctionDeclaration'
        && node.type !== 'FunctionExpression'
        && node.type !== 'ArrowFunctionExpression')
    ) {
      for (const key of Object.keys(node)) {
        if (!SKIPPED_KEYS.has(key)) {
          const value = (node as unknown as Record<string, unknown>)[key];
          if (Array.isArray(value)) {
            for (const child of value) {
              if (isAstNode(child)) {
                walk(child);
              }
            }
          } else if (isAstNode(value)) {
            walk(value);
          }
        }
      }
    }
  };

  walk(body);

  return returns;
};

export const singleReturnRule: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Require at most one return statement at the end of a function body',
    },
    schema: [],
    messages: {
      multipleReturns:
        'Function has {{count}} return statements. Use a single exit point at the end of the function.',
      returnNotAtEnd:
        'Return statement must be the last statement in the function body.',
    },
  },
  create(context) {
    const checkFunction = (node: FunctionNode): void => {
      if (node.body.type === 'BlockStatement') {
        const returns = collectReturns(node.body);
        if (returns.length > 1) {
          context.report({
            node: returns[1],
            messageId: 'multipleReturns',
            data: { count: String(returns.length) },
          });
        } else if (returns.length === 1) {
          const statements = node.body.body;
          const lastStatement = statements[statements.length - 1];
          if (lastStatement?.type !== 'ReturnStatement') {
            context.report({
              node: returns[0],
              messageId: 'returnNotAtEnd',
            });
          }
        }
      }
    };

    return {
      FunctionDeclaration: checkFunction,
      FunctionExpression: checkFunction,
      ArrowFunctionExpression: checkFunction,
    };
  },
};
