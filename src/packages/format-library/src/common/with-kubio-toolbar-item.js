import { EMPTY_OBJECT } from '@kubio/constants';
import {
	useDataHelperDefaultOptionsContext,
	useDataHelperPath,
	useKubioBlockContext,
	WithDataPathTypes,
} from '@kubio/core';
import { useInheritedTypographyValue } from '@kubio/global-data';
import { phpTrim } from '@kubio/utils';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useCallback, useMemo } from '@wordpress/element';
import isShallowEqual from '@wordpress/is-shallow-equal';
import {
	applyFormat,
	getActiveFormat,
	removeFormat,
} from '@wordpress/rich-text';
import { isArray, isEmpty, isObject, isUndefined, merge } from 'lodash';
import { getCSSProperties, setCSSProperties } from './css';
import { useGetSelection, useIsInline } from './use-is-inline';

const CORE_LINK = 'core/link';

// the start and end of the run of a format ( the same object on each character ) around the selection
const getFormatRun = ( { formats, start, end }, format ) => {
	const has = ( index ) => !! formats[ index ]?.includes( format );
	let runStart = start;
	let runEnd = end;
	while ( runStart > 0 && has( runStart - 1 ) ) {
		runStart--;
	}
	while ( runEnd < formats.length && has( runEnd ) ) {
		runEnd++;
	}
	return { start: runStart, end: runEnd };
};

const convertCSSPropKeyToDataHelperKey = ( property ) => {
	switch ( property ) {
		case 'font-weight':
			return 'weight';
		case 'font-size':
			return 'size';
		case 'font-family':
			return 'family';
		case 'line-height':
			return 'lineHeight';
		case 'letter-spacing':
			return 'letterSpacing';
		case 'text-decoration':
			return 'decoration';
		case 'text-transform':
			return 'transform';
		case 'font-style':
			return 'style';
		default:
			return property;
	}
};

const TypographyToolbarItemWrapper = ( {
	onChange: onInlineChange,
	isActive: isInlineActive,
	value: inlineValue,
	ToolbarItem,
	cssProperties,
	formatName,
	contentRef,
	isKubioSidebarControl,
} ) => {
	const { dataHelper } = useKubioBlockContext();
	const dataHelperDefaultOptions = useDataHelperDefaultOptionsContext();
	const { defaultOptions: inheritedOptions } = dataHelperDefaultOptions;
	const isInlineFromValue = useIsInline( isInlineActive, inlineValue );
	const selection = useGetSelection( inlineValue );

	const {
		nodeType: dataHelperNodeType,
		type: dateHelperType,
		path: dataHelperPath,
		options: dataHelperOptions,
		inline: inlineOnly,
	} = useMemo( () => {
		let dataHelperSettings = {
			nodeType: 'p',
			type: WithDataPathTypes.STYLE,
			path: 'typography',
			// styledComponent: undefined,
		};

		if ( dataHelper.block.kubioTypographyPath ) {
			dataHelperSettings = {
				...dataHelperSettings,
				...dataHelper.block.kubioTypographyPath(
					dataHelper,
					contentRef
				),
			};
		}

		const options = merge(
			{},
			{
				local: false,
				mergeData: true,
				mergeArrays: false,
				castType: null,
			},
			inheritedOptions,
			dataHelperSettings.options || {}
		);

		return {
			...dataHelperSettings,
			options,
			path: dataHelperSettings.path,
		};
	}, [ contentRef, dataHelper, inheritedOptions ] );

	// a block whose text has no style of its own ( kubioTypographyPath `inline`, e.g. the icon list item: the list styles
	// the text of all its items, a style on the item does not show ): the formats style the text itself, the whole text
	// when nothing is selected
	const isInline = isKubioSidebarControl || inlineOnly || isInlineFromValue;
	const getInlineTarget = () =>
		inlineOnly && inlineValue.start === inlineValue.end
			? { ...inlineValue, start: 0, end: inlineValue.text.length }
			: inlineValue;
	const keepSelection = ( nextValue ) =>
		inlineOnly
			? { ...nextValue, start: inlineValue.start, end: inlineValue.end }
			: nextValue;

	const {
		value: dataHelperValue,
		onChange: onChangeDataHelper,
		onReset: onResetDataHelper,
	} = useDataHelperPath(
		dataHelper,
		dateHelperType,
		dataHelperPath,
		dataHelperOptions
	);

	const inherited = useInheritedTypographyValue( dataHelperNodeType, '', {} );

	const dataHelperMapped = useMemo( () => {
		const styles = cssProperties.reduce( ( acc, property ) => {
			const prop = convertCSSPropKeyToDataHelperKey( property );

			if ( isUndefined( dataHelperValue?.[ prop ] ) ) {
				if ( ! isUndefined( inherited[ prop ] ) ) {
					return {
						...acc,
						[ property ]: inherited[ prop ],
					};
				}

				return acc;
			}

			return {
				...acc,
				[ property ]: dataHelperValue[ prop ],
			};
		}, {} );

		return Object.entries( styles ).reduce( ( acc, [ key, val ] ) => {
			let v = val;
			if ( isObject( v ) ) {
				if ( ! v.value ) {
					return acc;
				}
				v = `${ v.value }${ v.unit || '' }`;
				return {
					...acc,
					[ key ]: v,
				};
			}

			return {
				...acc,
				[ key ]: v,
			};
		}, {} );
	}, [ cssProperties, dataHelperValue, inherited ] );

	const inlineCSSValue = useMemo(
		() => getCSSProperties( inlineValue, formatName, cssProperties ),
		[ cssProperties, formatName, inlineValue ]
	);

	const cssValue = useMemo( () => {
		let possibleValue = {};

		if ( isInline ) {
			possibleValue = cssProperties.reduce( ( acc, property ) => {
				if ( ! isUndefined( inlineCSSValue[ property ] ) ) {
					return {
						...acc,
						[ property ]: inlineCSSValue[ property ],
					};
				}

				// skip merging values from dataHelper if the control is used in Kubio Sidebar (to avoid conflicts with other inline formats)
				// or the block styles its text inline only ( its own typography does not show ); the sidebar still shows the
				// block text color ( a color is written alone, no other property goes inline with it )
				if (
					inlineOnly ||
					( isKubioSidebarControl && property !== 'color' )
				) {
					return acc;
				}

				if ( ! isUndefined( dataHelperMapped[ property ] ) ) {
					return {
						...acc,
						[ property ]: dataHelperMapped[ property ],
					};
				}

				return acc;
			}, {} );
		} else {
			possibleValue = dataHelperMapped;
		}

		return possibleValue;
	}, [
		isInline,
		cssProperties,
		inlineCSSValue,
		isKubioSidebarControl,
		inlineOnly,
		dataHelperMapped,
	] );

	const updateInlineValue = ( nextValue ) => {
		const target = getInlineTarget();
		let nextFormats = target;
		if ( ! inlineOnly && isShallowEqual( nextValue, dataHelperMapped ) ) {
			nextFormats = removeFormat( target, formatName );
		} else {
			nextFormats = setCSSProperties( target, formatName, nextValue );
		}

		onInlineChange( keepSelection( nextFormats ) );
	};

	const onChange = ( nextValue ) => {
		if ( isEmpty( nextValue ) ) {
			return;
		}

		if ( isInline ) {
			return updateInlineValue( nextValue );
		}

		const mappedValue = cssProperties.reduce( ( acc, property ) => {
			if ( isUndefined( nextValue[ property ] ) ) {
				return acc;
			}
			const prop = convertCSSPropKeyToDataHelperKey( property );

			return {
				...acc,
				[ prop ]: phpTrim( nextValue[ property ], '"' ),
			};
		}, {} );

		onChangeDataHelper( mappedValue );
	};

	const onRemove = ( toRemove = cssProperties ) => {
		toRemove = isArray( toRemove ) ? toRemove : [ toRemove ];

		if ( isInline ) {
			if ( toRemove.length === cssProperties.length ) {
				return onInlineChange(
					keepSelection(
						removeFormat( getInlineTarget(), formatName )
					)
				);
			}

			const nextInline = {};
			Object.entries( inlineCSSValue ).forEach( ( [ key, val ] ) => {
				if ( toRemove.includes( key ) ) {
					nextInline[ key ] = null;
				} else {
					nextInline[ key ] = val;
				}
			} );

			return updateInlineValue( nextInline );
		}

		dataHelper.group( () => {
			toRemove.forEach( ( property ) => {
				const prop = convertCSSPropKeyToDataHelperKey( property );
				onResetDataHelper( prop );
			} );
		} );
	};

	return (
		<ToolbarItem
			value={ cssValue }
			onChange={ onChange }
			nodeType={ dataHelperNodeType }
			onRemove={ onRemove }
			isInline={ isInline }
			contentRef={ contentRef }
			selection={ selection }
		/>
	);
};

const AttributesToolbarItemWrapper = ( {
	onChange: onInlineChange,
	isActive: isInlineActive,
	value: inlineValue,
	ToolbarItem,
	formatName,
	attributes,
	contentRef,
	isKubioSidebarControl,
} ) => {
	const { dataHelper } = useKubioBlockContext();
	const isInlineFromValue = useIsInline( isInlineActive, inlineValue );
	const selection = useGetSelection( inlineValue );

	// a plain <a> is a core/link ( a link saved before Kubio's own link format, the default copyright link ): the
	// Kubio fields and blocks don't allow core/link, so the link format shows it as its own and, once changed, turns
	// the whole link into its format ( no link nested in the old one )
	const coreLink = useMemo(
		() =>
			attributes?.includes( 'href' ) &&
			! getActiveFormat( inlineValue, formatName )
				? getActiveFormat( inlineValue, CORE_LINK )
				: null,
		[ attributes, formatName, inlineValue ]
	);

	const isInline = isKubioSidebarControl || isInlineFromValue || !! coreLink;

	const activeValue = useMemo( () => {
		if ( coreLink ) {
			const { url: href, target, rel } = coreLink.attributes || {};
			return { href, target, rel };
		}
		const activeFormat = getActiveFormat( inlineValue, formatName );
		return activeFormat ? activeFormat.attributes : EMPTY_OBJECT;
	}, [ coreLink, formatName, inlineValue ] );

	// the core/link replaced over its whole run, the selection kept
	const withoutCoreLink = useCallback( () => {
		const { start, end } = getFormatRun( inlineValue, coreLink );
		return {
			range: { start, end },
			value: removeFormat( inlineValue, CORE_LINK, start, end ),
		};
	}, [ coreLink, inlineValue ] );

	const updateInlineValue = useCallback(
		( nextValue ) => {
			const format = {
				type: formatName,
				attributes: {
					...nextValue,
				},
			};

			if ( ! coreLink ) {
				onInlineChange( applyFormat( inlineValue, format ) );
				return;
			}

			const { range, value } = withoutCoreLink();
			onInlineChange(
				applyFormat( value, format, range.start, range.end )
			);
		},
		[ coreLink, formatName, inlineValue, onInlineChange, withoutCoreLink ]
	);

	const removeInline = useCallback(
		() =>
			onInlineChange(
				coreLink
					? withoutCoreLink().value
					: removeFormat( inlineValue, formatName )
			),
		[ coreLink, formatName, inlineValue, onInlineChange, withoutCoreLink ]
	);

	return (
		<ToolbarItem
			isInline={ isInline }
			inlineValue={ activeValue }
			removeInline={ removeInline }
			updateInline={ updateInlineValue }
			dataHelper={ dataHelper }
			contentRef={ contentRef }
			selection={ selection }
		/>
	);
};

export const withKubioToolbarItem = ( {
	cssProperties,
	attributes,
	...rest
} ) =>
	createHigherOrderComponent( ( ToolbarItem ) => {
		return ( props ) => {
			const {
				onChange: onInlineChange,
				isActive: isInlineActive,
				value: inlineValue,
				contentRef,
			} = props;

			const { dataHelper } = useKubioBlockContext();
			if ( ! dataHelper ) {
				return null;
			}

			const isKubioSidebarControl = !! contentRef?.current?.hasAttribute(
				'data-kubio-is-sidebar-rich-text'
			);

			if ( !! attributes ) {
				return (
					<AttributesToolbarItemWrapper
						onChange={ onInlineChange }
						isActive={ isInlineActive }
						value={ inlineValue }
						ToolbarItem={ ToolbarItem }
						attributes={ attributes }
						contentRef={ contentRef }
						isKubioSidebarControl={ isKubioSidebarControl }
						{ ...rest }
					/>
				);
			}

			return (
				<TypographyToolbarItemWrapper
					onChange={ onInlineChange }
					isActive={ isInlineActive }
					value={ inlineValue }
					ToolbarItem={ ToolbarItem }
					cssProperties={ cssProperties }
					contentRef={ contentRef }
					isKubioSidebarControl={ isKubioSidebarControl }
					{ ...rest }
				/>
			);
		};
	}, 'withKubioToolbarItem' );
