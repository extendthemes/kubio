/**
 * Local ESLint rules for Kubio.
 *
 * `no-unsafe-jquery-html`: in the frontend scripts, component options come from markup ( data-* attributes and
 * data-kubio-settings, deep merged by the Colibri autoloader, which starts on any [data-kubio-component] element,
 * user content too ). `$( string )` builds a string whose first non-space character is `<` as HTML and runs its
 * inline handlers, and so do the jQuery methods that insert content. The rule reports those calls when the argument
 * isn't plainly safe; look values up with `findBySelector()` ( from `@kubio/scripts`, also `Colibri.findBySelector` ) and
 * insert text with `.text()`.
 */

const JQUERY_CALLEES = new Set( [ '$', 'jQuery' ] );

// Methods that parse a string argument as HTML ( or hand it to `$()` ).
const HTML_METHODS = new Set( [
	'html',
	'append',
	'prepend',
	'after',
	'before',
	'replaceWith',
	'add',
	'wrap',
	'wrapAll',
	'wrapInner',
	'appendTo',
	'prependTo',
	'insertAfter',
	'insertBefore',
	'replaceAll',
] );

// Globals and names that are DOM nodes, jQuery sets or callbacks by convention.
const SAFE_IDENTIFIERS = new Set( [ 'window', 'document', 'undefined' ] );
const SAFE_NAME =
	/^\$|(?:^el|El|^element|Element|Elements|^node|Node|Nodes|^item|Item|^items|Items|^child|Child|^children|^replacer|^canvas|^iframe|Iframe|^wrapper|Wrapper)$/;

// Calls that return a jQuery set, a DOM node or a callback whatever their argument.
const SAFE_CALLS = new Set( [
	'findBySelector',
	'find',
	'children',
	'closest',
	'parent',
	'parents',
	'parentsUntil',
	'siblings',
	'next',
	'prev',
	'eq',
	'first',
	'last',
	'filter',
	'not',
	'clone',
	'get',
	'getIframe',
	'getScrollingElement',
	'querySelector',
	'querySelectorAll',
	'getElementById',
	'createElement',
] );

// Objects that hold component options, merged from markup ( data-* attributes, data-kubio-settings ).
const OPTION_OBJECTS = new Set( [ 'opts', 'options', 'settings', 'dataset' ] );

function readsOptions( node ) {
	for (
		let current = node;
		current.type === 'MemberExpression';
		current = current.object
	) {
		const object = current.object;
		let name = null;
		if ( object.type === 'Identifier' ) {
			name = object.name;
		} else if ( object.type === 'MemberExpression' && ! object.computed ) {
			name = object.property.name;
		}
		if ( OPTION_OBJECTS.has( name ) ) {
			return true;
		}
	}
	return false;
}

// Properties that hold DOM nodes ( event targets, tree links ).
const SAFE_PROPERTIES = new Set( [
	'target',
	'currentTarget',
	'relatedTarget',
	'delegateTarget',
	'parentNode',
	'parentElement',
	'firstChild',
	'lastChild',
	'firstElementChild',
	'lastElementChild',
	'nextSibling',
	'previousSibling',
	'nextElementSibling',
	'previousElementSibling',
	'body',
	'documentElement',
	'head',
	'ownerDocument',
	'defaultView',
	'contentWindow',
	'contentDocument',
] );

// A string jQuery can't read as HTML: its first character is there and isn't `<` or whitespace.
const startsSafe = ( text ) => text.length > 0 && ! /^[\s<]/.test( text );

function isSafeArgument( node, scope, seen = new Set() ) {
	if ( ! node ) {
		return true;
	}

	switch ( node.type ) {
		case 'Literal':
			// A string literal is the author's own markup or selector.
			return true;
		case 'TemplateLiteral':
			return (
				node.expressions.length === 0 ||
				startsSafe( node.quasis[ 0 ].value.cooked )
			);
		case 'ThisExpression':
		case 'FunctionExpression':
		case 'ArrowFunctionExpression':
		case 'ObjectExpression':
			return true;
		case 'Identifier':
			return (
				SAFE_IDENTIFIERS.has( node.name ) ||
				SAFE_NAME.test( node.name ) ||
				isSafeConst( node, scope, seen )
			);
		case 'MemberExpression': {
			if ( readsOptions( node ) ) {
				// `this.opts.target`, `options.mind.el`: from markup, whatever the key is called
				return false;
			}
			if ( node.computed ) {
				// `$els[ i ]`, `this.$items[ 0 ]`: an item of a jQuery set or a node list.
				return isSafeArgument( node.object, scope, seen );
			}
			const name = node.property.name;
			return SAFE_PROPERTIES.has( name ) || SAFE_NAME.test( name );
		}
		case 'BinaryExpression':
			// `'#' + id`, `'.a ' + cls`: a selector, never the HTML branch.
			if ( node.operator !== '+' ) {
				return true;
			}
			return startsSafeConcat( node );
		case 'CallExpression':
			// `$( $( x ) )`, `$( findBySelector( x ) )`, `$( el.parent() )`: already a jQuery set or a node.
			return (
				( node.callee.type === 'Identifier' &&
					( JQUERY_CALLEES.has( node.callee.name ) ||
						SAFE_CALLS.has( node.callee.name ) ) ) ||
				( node.callee.type === 'MemberExpression' &&
					! node.callee.computed &&
					SAFE_CALLS.has( node.callee.property.name ) )
			);
		case 'ConditionalExpression':
			return (
				isSafeArgument( node.consequent, scope, seen ) &&
				isSafeArgument( node.alternate, scope, seen )
			);
		case 'LogicalExpression':
			return (
				isSafeArgument( node.left, scope, seen ) &&
				isSafeArgument( node.right, scope, seen )
			);
		default:
			return false;
	}
}

// A variable never reassigned, whose initial value is safe: `const content = \`<div …>\``, `const title = $( this ).find( … )`.
function isSafeConst( node, scope, seen ) {
	if ( ! scope || seen.has( node.name ) ) {
		return false;
	}
	let current = scope;
	let variable;
	while ( current && ! variable ) {
		variable = current.set.get( node.name );
		current = current.upper;
	}
	if ( ! variable || variable.defs.length !== 1 ) {
		return false;
	}
	const def = variable.defs[ 0 ];
	if ( def.type === 'FunctionName' ) {
		return true;
	}
	if (
		def.type !== 'Variable' ||
		! def.node.init ||
		variable.references.some(
			( ref ) => ref.isWrite() && ref.identifier !== def.name
		)
	) {
		return false;
	}
	seen.add( node.name );
	return isSafeArgument( def.node.init, scope, seen );
}

function startsSafeConcat( node ) {
	let left = node;
	while ( left.type === 'BinaryExpression' && left.operator === '+' ) {
		left = left.left;
	}
	if ( left.type === 'Literal' && typeof left.value === 'string' ) {
		return startsSafe( left.value );
	}
	if ( left.type === 'TemplateLiteral' ) {
		return startsSafe( left.quasis[ 0 ].value.cooked );
	}
	return false;
}

// Calls that are the DOM's own methods, not jQuery's: `classList.add( x )`, `parent.insertBefore( node, ref )`,
// `document.body.append( node )` ( a DOM append takes strings as text ).
function isNativeDomCall( node ) {
	const { callee } = node;
	const object = callee.object;
	const name = callee.property.name;
	if (
		name === 'add' &&
		object.type === 'MemberExpression' &&
		! object.computed &&
		object.property.name === 'classList'
	) {
		return true;
	}
	if ( name === 'insertBefore' && node.arguments.length === 2 ) {
		return true;
	}
	return (
		object.type === 'MemberExpression' &&
		! object.computed &&
		object.object.type === 'Identifier' &&
		object.object.name === 'document'
	);
}

const noUnsafeJqueryHtml = {
	meta: {
		type: 'problem',
		docs: {
			description:
				'Disallow values that may come from markup reaching $() / jQuery() or a jQuery method that parses HTML',
		},
		schema: [],
		messages: {
			call: '{{ callee }}( … ) parses a string starting with "<" as HTML. Use findBySelector() for a selector from options, or disable with a reason when the value is never from markup.',
			method: '.{{ method }}( … ) parses a string as HTML. Use .text() for text, or disable with a reason when the value is never from markup.',
		},
	},
	create( context ) {
		return {
			CallExpression( node ) {
				const { callee } = node;
				const arg = node.arguments[ 0 ];
				const scope = context.sourceCode.getScope( node );

				if (
					callee.type === 'Identifier' &&
					JQUERY_CALLEES.has( callee.name )
				) {
					if ( ! isSafeArgument( arg, scope ) ) {
						context.report( {
							node,
							messageId: 'call',
							data: { callee: callee.name },
						} );
					}
					return;
				}

				if (
					callee.type === 'MemberExpression' &&
					! callee.computed &&
					HTML_METHODS.has( callee.property.name ) &&
					arg &&
					! isSafeArgument( arg, scope ) &&
					! isNativeDomCall( node )
				) {
					context.report( {
						node,
						messageId: 'method',
						data: { method: callee.property.name },
					} );
				}
			},
		};
	},
};

module.exports = {
	rules: {
		'no-unsafe-jquery-html': noUnsafeJqueryHtml,
	},
};
