// Checks the page's code against the Structure and Code rules in Ki.CL's CLAUDE.md, so they're found
// by a command rather than by review. It reports and changes nothing; what a script can't judge
// (whether a split follows what differs, whether a comment gives a reason) is left to review.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

import { parseAst } from 'rolldown/parseAst';

const SRC = resolve('Client/src');
const ROOTS = [
  'back',
  'client',
  'pile',
  'presets',
  'preview',
  'scene',
  'training',
  'trial',
  'versions',
].map((root) => {
  return join(SRC, root);
});
// Design-system components that read their children, so a list maps straight to them.
const READ_CHILDREN = ['SegmentedItem', 'SelectItem', 'SelectTrigger'];
const LIMIT = 80;
const LABEL =
  /^\s*\/\/ (Routes|Components|Hooks|Context|Partials|Libraries|Constants|Icons|Spec)$/gm;

const walk = (dir) => {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);

    if (statSync(path).isDirectory()) {
      return walk(path);
    }

    return /\.tsx?$/.test(name) && !name.endsWith('.test.ts') ? [path] : [];
  });
};

const findings = [];
// Which files import each module, to find what's shared by one subtree only.
const importers = new Map();

const children = (node) => {
  return Object.values(node).flatMap((value) => {
    if (Array.isArray(value)) {
      return value.filter((item) => {
        return item && typeof item.type === 'string';
      });
    }

    return value && typeof value.type === 'string' ? [value] : [];
  });
};

const some = (node, test) => {
  return (
    test(node) ||
    children(node).some((child) => {
      return some(child, test);
    })
  );
};

const isJsx = (node) => {
  return node?.type === 'JSXElement' || node?.type === 'JSXFragment';
};

const returned = (fn) => {
  if (fn.body.type !== 'BlockStatement') {
    return fn.body;
  }

  return fn.body.body.findLast((statement) => {
    return statement.type === 'ReturnStatement';
  })?.argument;
};

const tag = (element) => {
  const { name } = element.openingElement;

  return name.type === 'JSXMemberExpression'
    ? `${name.object.name}.${name.property.name}`
    : name.name;
};

const checkFile = (file) => {
  const text = readFileSync(file, 'utf8');
  const program = parseAst(text, {
    lang: file.endsWith('.tsx') ? 'tsx' : 'ts',
  });
  const at = (node) => {
    return text.slice(0, node?.start ?? 0).split('\n').length;
  };
  const report = (node, rule) => {
    findings.push(`${relative(SRC, file)}:${at(node)}  ${rule}`);
  };
  const modules = new Map();
  const components = [];

  const checkImport = (node) => {
    const spec = node.source.value;

    modules.set(spec, (modules.get(spec) ?? 0) + 1);

    const resolved = spec.startsWith('.')
      ? resolve(dirname(file), spec)
      : spec.startsWith('arm/')
        ? join(SRC, spec.slice(4))
        : null;

    if (resolved) {
      importers.set(resolved, [...(importers.get(resolved) ?? []), file]);
    }

    const to = spec.startsWith('.')
      ? resolve(dirname(file), spec)
      : spec.startsWith('arm/')
        ? join(SRC, spec.slice(4))
        : null;

    // The engine and the three wrapper are libraries to the page, as a package is.
    if (
      !to ||
      !ROOTS.some((root) => {
        return to.startsWith(root);
      })
    ) {
      return;
    }

    if (to.startsWith(`${dirname(file)}/`)) {
      return;
    }

    const above = `${dirname(file)}/`.startsWith(`${dirname(to)}/`);
    // A piece inside a hook's folder belongs to that hook; mixing it with another is the parent's work.
    if (above && /\/use-[^/]+\/[^/]+$/.test(to)) {
      report(
        node,
        `reaches into another hook's pieces at ${spec}; let their parent compose them`
      );

      return;
    }

    // What a folder shares sits directly in it, as a file or a folder of its own.
    if (above) {
      return;
    }

    if (to.startsWith(`${dirname(file)}/`) || dirname(to) === dirname(file)) {
      return;
    }

    report(node, `${above ? 'upward' : 'sideways'} import of ${spec}`);
  };

  const checkComponent = (name, fn) => {
    const [param] = fn.params;
    const fields =
      param?.type === 'ObjectPattern'
        ? param.properties
            .map((property) => {
              return property.key?.name;
            })
            .filter((field) => {
              return field && field !== 'children';
            })
        : [];
    const hooks =
      fn.body.type === 'BlockStatement'
        ? fn.body.body.filter((statement) => {
            return (
              statement.type === 'VariableDeclaration' &&
              /=\s*use[A-Z]/.test(text.slice(statement.start, statement.end))
            );
          })
        : [];
    const returnedValue = returned(fn);
    // A provider that can't build its value without its owner's data renders nothing instead.
    const element =
      returnedValue?.type === 'ConditionalExpression'
        ? returnedValue.consequent
        : returnedValue;

    if (!name.endsWith('Provider') && fields.length > 1) {
      report(
        fn,
        `<${name}> takes props besides its identifying field: ${fields.join(', ')}`
      );
    }

    if (hooks.length > 3) {
      report(
        fn,
        `<${name}> opens with ${hooks.length} hook calls; move them into a use-*.ts`
      );
    }

    if (
      name.endsWith('Provider') &&
      !(element?.type === 'JSXElement' && tag(element).endsWith('.Provider'))
    ) {
      report(fn, `<${name}> renders markup of its folder`);
    }
  };

  const checkMap = (node) => {
    const [callback] = node.arguments;

    if (!callback?.body || !some(callback, isJsx)) {
      return;
    }

    const element = returned(callback);

    if (element?.type !== 'JSXElement') {
      report(node, 'a .map renders markup instead of one item part');

      return;
    }

    const name = tag(element);
    const props = element.openingElement.attributes.filter((attribute) => {
      return attribute.name?.name !== 'key';
    });

    if (READ_CHILDREN.includes(name)) {
      return;
    }

    if (!/^[A-Z]/.test(name) || name.includes('.')) {
      report(node, `a .map renders <${name}> instead of an item part`);

      return;
    }

    if (props.length > 1 || element.children.length) {
      report(node, `a .map passes <${name}> more than its identifying field`);
    }
  };

  const visit = (node, parent) => {
    if (node.type === 'ImportDeclaration') {
      checkImport(node);
    }

    if (
      (node.type === 'ExportNamedDeclaration' ||
        node.type === 'ExportAllDeclaration') &&
      node.source
    ) {
      const spec = node.source.value;
      const resolved = spec.startsWith('.')
        ? resolve(dirname(file), spec)
        : spec.startsWith('arm/')
          ? join(SRC, spec.slice(4))
          : null;

      if (resolved) {
        importers.set(resolved, [...(importers.get(resolved) ?? []), file]);
      }
    }

    if (node.type === 'ExportDefaultDeclaration') {
      report(node, 'a default export');
    }

    if (
      node.type === 'VariableDeclarator' &&
      parent?.type === 'VariableDeclaration' &&
      /^[A-Z]/.test(node.id.name ?? '') &&
      node.init?.type === 'ArrowFunctionExpression' &&
      some(node.init, isJsx)
    ) {
      components.push(node);
      checkComponent(node.id.name, node.init);
    }

    if (
      node.type === 'CallExpression' &&
      node.callee.type === 'MemberExpression' &&
      node.callee.property.name === 'map'
    ) {
      checkMap(node);
    }

    if (
      node.type === 'LogicalExpression' &&
      node.operator === '&&' &&
      some(node.right, isJsx)
    ) {
      report(node, '`&&` renders markup; use `? value : null`');
    }

    if (node.type === 'IfStatement') {
      if (node.alternate?.type === 'IfStatement') {
        report(node, 'an `else if` chain; return early');
      }

      if (node.consequent.type !== 'BlockStatement') {
        report(node, 'an `if` without braces');
      }
    }

    if (
      node.type === 'ArrowFunctionExpression' &&
      node.body.type !== 'BlockStatement'
    ) {
      report(node, 'an arrow function without a block body');
    }

    if (
      node.type === 'JSXAttribute' &&
      node.name.name === 'className' &&
      node.value
    ) {
      const value = text.slice(node.value.start, node.value.end);

      if (/^\{?`[^`]*\s[^`]*`\}?$|^'[^']*\s[^']*'$/.test(value)) {
        report(node, 'several classes in one string; use classNames');
      }
    }

    children(node).forEach((child) => {
      visit(child, node);
    });
  };

  if (text.split('\n').length - 1 > LIMIT) {
    report(null, `${text.split('\n').length - 1} lines, over ${LIMIT}`);
  }

  visit(program, null);

  if (components.length > 1) {
    report(components[1], `${components.length} components in one file`);
  }

  modules.forEach((count, spec) => {
    if (count > 1) {
      report(null, `${spec} imported ${count} times`);
    }
  });

  const labels = text.match(LABEL);

  if (labels) {
    report(null, `label comments: ${labels.join(', ').trim()}`);
  }
};

ROOTS.flatMap(walk).forEach(checkFile);

// A folder named context holds a context; shared helpers and parts are named for what they are.
ROOTS.flatMap(walk)
  .filter((file) => {
    return /\/context\/index\.tsx?$/.test(file);
  })
  .forEach((entry) => {
    const folder = dirname(entry);
    const holds = readdirSync(folder, { recursive: true }).some((name) => {
      const path = join(folder, String(name));

      return (
        /\.tsx?$/.test(path) &&
        readFileSync(path, 'utf8').includes('createContext')
      );
    });

    if (!holds) {
      findings.push(
        `${relative(SRC, folder)}  is named context but creates none`
      );
    }
  });

// A context folder holds its provider and the hooks that build its value; a component drawn from it lives outside.
ROOTS.flatMap(walk)
  .filter((file) => {
    return (
      /\/context\/.+\.tsx$/.test(file) && !file.endsWith('/context/index.tsx')
    );
  })
  .filter((file) => {
    return /^const [A-Z]\w*: React\.FunctionComponent/m.test(
      readFileSync(file, 'utf8')
    );
  })
  .forEach((file) => {
    findings.push(
      `${relative(SRC, file)}  is a component inside a context folder`
    );
  });

// A module kept where a folder shares things (a file directly in it, or its context) belongs inside
// the one child that uses it, when only that child does.
importers.forEach((users, module) => {
  const folder = dirname(module);
  const outside = users.filter((user) => {
    return (
      dirname(user) !== folder &&
      !/\/index\.tsx?$/.test(user.slice(folder.length))
    );
  });
  const children = new Set(
    users
      .filter((user) => {
        return user.startsWith(`${folder}/`) && dirname(user) !== folder;
      })
      .map((user) => {
        return user.slice(folder.length + 1).split('/')[0];
      })
  );
  const beside = users.filter((user) => {
    return dirname(user) === folder;
  });

  if (
    !ROOTS.some((root) => {
      return module.startsWith(root);
    }) ||
    !outside.length ||
    children.size !== 1 ||
    beside.length
  ) {
    return;
  }

  findings.push(
    `${relative(SRC, module)}  is shared at ${relative(SRC, folder)} but used only inside ${[...children][0]}/: isolate it there`
  );
});

console.log(findings.join('\n'));
console.log(`\n${findings.length} findings`);
process.exitCode = findings.length ? 1 : 0;
