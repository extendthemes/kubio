import { useGlobalDataFonts } from '@kubio/global-data';
import { useMemo, useRef, useState } from '@wordpress/element';
import List from 'react-virtualized/dist/es/List';
import { loadGoogleFonts } from '@kubio/utils';
import { BaseControl } from '@wordpress/components';
import filterFonts from './filter-fonts';
import FontListItem from './font-list-item';
import { FontSearch } from './font-search';

const FontsList = ( {
	value,
	onChange,
	displayFonts = 10,
	fontItemHeight = 30,
} ) => {
	const [ search, setSearch ] = useState( '' );

	const { customFonts, getExtraFonts, getAvailableGoogleFonts } =
		useGlobalDataFonts();

	const extraFonts = getExtraFonts();

	const { getGoogleFonts, addGoogleFont } = useGlobalDataFonts();
	const availableGoogleFonts = useMemo(
		() => getAvailableGoogleFonts(),
		[ getAvailableGoogleFonts ]
	);

	// the site's fonts get the preview image of the collection too
	const savedFonts = getGoogleFonts();
	const usedFonts = useMemo( () => {
		const previews = {};
		availableGoogleFonts.forEach( ( font ) => {
			previews[ font.family ] = font.preview;
		} );
		return savedFonts.map( ( font ) =>
			previews[ font.family ]
				? { ...font, preview: previews[ font.family ] }
				: font
		);
	}, [ savedFonts, availableGoogleFonts ] );

	const notUsedFonts = useMemo( () => {
		const usedFamilies = usedFonts.map( ( font ) => font.family );

		return availableGoogleFonts.filter(
			( font ) => usedFamilies.indexOf( font.family ) === -1
		);
	}, [ usedFonts, availableGoogleFonts ] );

	const filteredUsedFonts = useMemo(
		() => filterFonts( usedFonts, search ),
		[ search, usedFonts ]
	);

	const filteredNotUsedFonts = useMemo(
		() => filterFonts( notUsedFonts, search ),
		[ search, notUsedFonts ]
	);

	const filteredCustomFonts = useMemo(
		() => filterFonts( customFonts, search ),
		[ search, customFonts ]
	);

	const filteredExtraFonts = useMemo( () =>
		filterFonts( extraFonts, search )
	);

	const finalList = useMemo( () => {
		return [].concat(
			filteredUsedFonts,
			filteredUsedFonts.length ? [ { separator: true } ] : [], // add separator only if the are usedFonts

			filteredCustomFonts,
			filteredCustomFonts.length ? [ { separator: true } ] : [],

			filteredExtraFonts,
			filteredExtraFonts.length ? [ { separator: true } ] : [],
			filteredNotUsedFonts
		);
	}, [
		filteredUsedFonts,
		filteredCustomFonts,
		filteredExtraFonts,
		filteredNotUsedFonts,
	] );

	const onFontClicked = ( { family, variants, fontType } ) => {
		if ( fontType !== 'custom' ) {
			loadGoogleFonts( [ { family, variants } ] );
		}
		if ( fontType === 'google' ) {
			addGoogleFont( { family, variants } );
		}

		onChange( family );
	};

	const pastSeparator = useRef( false );
	const renderRow = ( props ) => {
		if ( props.index === 0 ) {
			pastSeparator.current = false;
		}
		const item = finalList[ props.index ];
		const isSelected = item.family === value;
		if ( item.separator && ! pastSeparator.current ) {
			pastSeparator.current = true;
		}

		return (
			<FontListItem
				key={ props.index }
				item={ item }
				style={ props.style }
				isSelected={ isSelected }
				onClick={ onFontClicked }
				pastSeparator={ pastSeparator.current }
			/>
		);
	};

	return (
		<BaseControl>
			<FontSearch value={ search } onChange={ setSearch } />

			<List
				width={ 250 }
				rowHeight={ fontItemHeight }
				rowCount={ finalList.length }
				rowRenderer={ renderRow }
				height={ displayFonts * fontItemHeight }
			/>
		</BaseControl>
	);
};

export { FontsList };
