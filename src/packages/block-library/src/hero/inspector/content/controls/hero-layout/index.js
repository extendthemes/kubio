import { STORE_KEY } from '@kubio/constants';
import { GutentagSelectControl, SelectWithIconControl } from '@kubio/controls';
import { ProMoreOptions, withCurrentOption } from '@kubio/pro';
import { useActiveMedia, withComputedData } from '@kubio/core';
import { columnWidth as columnWidthType } from '@kubio/style-manager';
import {
	findBlockByName,
	findParentWithChildBlockName,
	refreshBlockStyleRefs,
	transformTemplateToBlock,
} from '@kubio/utils';
import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import _, { find } from 'lodash';
import NamesOfBlocks from '../../../../../blocks-list';
import { COLUMN_TYPE_VALUES, columnTypePath } from '../../../../config';
import { HeroVariations } from '../../../../variations';
import { insertDummyItems, layoutDefaults, properties } from './config';

const HeroLayout_ = ( { computed } ) => {
	const { heroLayout, mediaType, mediaColumnHelperExists } = computed;

	return (
		<>
			<SelectWithIconControl
				label={ __( 'Hero layout', 'kubio' ) }
				{ ...heroLayout }
			/>
			<ProMoreOptions
				label={ __( 'More layouts in PRO', 'kubio' ) }
				urlArgs={ { source: 'hero-layout', content: 'layouts' } }
			/>
			{ mediaColumnHelperExists && (
				<>
					<GutentagSelectControl
						label={ 'Media Type' }
						{ ...mediaType }
						footer={
							<ProMoreOptions
								label={ __(
									'More media types in PRO',
									'kubio'
								) }
								urlArgs={ {
									source: 'hero-layout',
									content: 'media-types',
								} }
							/>
						}
					/>
				</>
			) }
		</>
	);
};

const {
	getMediaColumnTopBottom,
	getMediaColumnLeftRight,
	getTextColumn,
	getMediaColumnImage,
	getMediaColumnVideo,
	getMediaColumnMultipleImages,
} = layoutDefaults;

const LAYOUT_VALUES = properties.layout.values;
const MEDIA_TYPE_VALUES = properties.mediaType.values;

const COLUMN_WIDTH_TYPES_VALUES = columnWidthType.ColumnWidthTypes;

const COLUMN_SIZES_BY_MEDIA = {
	ONE_PER_ROW: {
		desktop: { value: 80, unit: '%' },
		tablet: { value: 80, unit: '%' },
		mobile: { value: 100, unit: '%' },
	},
	TWO_PER_ROW: {
		desktop: { value: 50, unit: '%' },
		tablet: { value: 80, unit: '%' },
		mobile: { value: 100, unit: '%' },
	},
};

const layoutIsTextWithMedia = ( value ) => {
	switch ( value ) {
		case LAYOUT_VALUES.TEXT_WITH_MEDIA_ABOVE:
		case LAYOUT_VALUES.TEXT_WITH_MEDIA_BELOW:
		case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_LEFT:
		case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_RIGHT:
			return true;
		default:
			return false;
	}
};

const getMediaColumnByLayout = ( layout ) => {
	let column = null;
	switch ( layout ) {
		case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_RIGHT:
		case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_LEFT:
			column = getMediaColumnLeftRight();
			break;
	}
	return column;
};

const useComputed = ( heroDataHelper ) => {
	const {
		insertBlock,
		moveBlocksToPosition,
		removeBlock,
		replaceBlock,
		replaceInnerBlocks,
	} = useDispatch( 'core/block-editor' );
	const { getBlock, isFrontPage, getBlockRootClientId } = useSelect(
		( select ) => {
			// eslint-disable-next-line no-shadow
			const { getBlock, getBlocks, getBlockRootClientId } =
				select( 'core/block-editor' );
			return {
				getBlock,
				getBlocks,
				getBlockRootClientId,
				isFrontPage: select( STORE_KEY )?.getIsFrontPage?.() || false,
			};
		}
	);

	const defaultDataHelperOptions = {
		autoSave: false,
		forceLoadStoreData: true,
	};

	const selectedMedia = useActiveMedia();

	//only get rows. Down arrow is also a possible child for hero
	const rows = heroDataHelper
		.withChildren( defaultDataHelperOptions )
		.filter(
			( dataHelper ) => dataHelper?.blockName === NamesOfBlocks.ROW
		);
	const rowDataHelper = _.get( rows, 0, null );

	// What the hero's layouts hold: in its words' column headings, texts and buttons (a row or a column holding only
	// them, as one narrowing a lead, is words still), in its media column one picture, video or collage. A column
	// holding more — an icon, a list, a form, a badge among the words, a card over the picture — makes the hero its
	// own layout: choosing one places its columns, the parts stay in them.
	const WORD_PARTS = [
		NamesOfBlocks.HEADING,
		NamesOfBlocks.TEXT,
		NamesOfBlocks.BUTTON_GROUP,
		NamesOfBlocks.SPACER,
	];
	const WORD_HOLDERS = [ NamesOfBlocks.ROW, NamesOfBlocks.COLUMN ];
	const MEDIA_PARTS = [
		NamesOfBlocks.IMAGE,
		NamesOfBlocks.VIDEO,
		NamesOfBlocks.MULTIPLE_IMAGES,
	];
	const onlyWords = ( dataHelper ) =>
		dataHelper
			.withChildren()
			.every(
				( part ) =>
					WORD_PARTS.includes( part.blockName ) ||
					( WORD_HOLDERS.includes( part.blockName ) &&
						part.withChildren().length > 0 &&
						onlyWords( part ) )
			);
	const hasExtraParts = ( column ) => {
		switch ( column.getProp( columnTypePath ) ) {
			case COLUMN_TYPE_VALUES.TEXT:
				return ! onlyWords( column );
			case COLUMN_TYPE_VALUES.MEDIA: {
				const parts = column.withChildren();
				return (
					parts.length !== 1 ||
					! MEDIA_PARTS.includes( parts[ 0 ].blockName )
				);
			}
		}
		return false;
	};
	/**
	 * Whether a block holds one of `names` among its parts, however deep.
	 * @param dataHelper
	 * @param names
	 */
	const holds = ( dataHelper, names ) =>
		dataHelper
			.withChildren()
			.some(
				( part ) =>
					names.includes( part.blockName ) || holds( part, names )
			);

	const getIsCustomLayout = () => {
		if ( rows.length > 1 ) {
			return true;
		}

		let extraColumns = false;
		if ( rowDataHelper ) {
			const columnsDataHelper = rowDataHelper.withChildren();
			columnsDataHelper.forEach( ( column ) => {
				if (
					! column.getProp( columnTypePath ) ||
					hasExtraParts( column )
				) {
					extraColumns = true;
				}
			} );
		}
		return extraColumns;
	};

	const isCustomLayout = getIsCustomLayout();

	const getNodeByType = ( mediaType ) => {
		let node = null;
		const findNodeByType = ( dataHelper ) => {
			if ( dataHelper.getProp( columnTypePath ) === mediaType ) {
				node = dataHelper;
			}
		};

		if ( isCustomLayout ) {
			rows.forEach( ( row ) => {
				if ( row ) {
					const columnsDataHelper = row.withChildren();
					columnsDataHelper.forEach( findNodeByType );
				}
			} );
		} else if ( rowDataHelper ) {
			const columnsDataHelper = rowDataHelper.withChildren();
			columnsDataHelper.forEach( findNodeByType );
		}

		return node;
	};

	const getMediaColumnHelper = () => {
		return getNodeByType( COLUMN_TYPE_VALUES.MEDIA );
	};
	const getTextColumnHelper = () => {
		return getNodeByType( COLUMN_TYPE_VALUES.TEXT );
	};

	let mediaColumnHelper = getMediaColumnHelper();

	// eslint-disable-next-line no-unused-vars
	let textColumnHelper = getTextColumnHelper();

	const getActiveRow = () => {
		let row = null;
		if ( mediaColumnHelper ) {
			row = mediaColumnHelper.withParent();
		}
		if ( textColumnHelper && ! row ) {
			row = textColumnHelper.withParent();
		}
		if ( ! row ) {
			row = rowDataHelper;
		}

		return row;
	};

	// (`let`: a layout chosen from "Custom" may make another row the active one, changeLayoutFromCustom)
	let activeRow = getActiveRow();
	let activeRowClientId = activeRow?.clientId;
	let activeRowColumns = activeRow ? activeRow.withChildren() : [];
	const updatingLayout = useRef( false );
	const getColumnWidth = ( columnHelper ) => {
		const options = {
			styledComponent: 'container',
			local: true,
		};
		if ( ! columnHelper ) {
			return null;
		}
		return columnHelper.getStyle(
			'columnWidth.custom.value',
			null,
			options
		);
	};
	const getColumnsAreOnTheSameRow = () => {
		if ( ! mediaColumnHelper?.clientId ) {
			return true;
		}

		const mediaWidth = getColumnWidth( mediaColumnHelper );
		const textWidth = getColumnWidth( textColumnHelper );
		if ( ! textWidth || ! mediaWidth ) {
			return false;
		}

		const rowWidthPercentage = 100;
		return Number( mediaWidth ) + Number( textWidth ) <= rowWidthPercentage;
	};

	const textColumnHelperIsFirst = ( () => {
		const firstColumn = _.get( activeRowColumns, 0 );
		if ( ! firstColumn ) {
			return false;
		}
		return (
			firstColumn.getProp( columnTypePath ) === COLUMN_TYPE_VALUES.TEXT
		);
	} )();
	const getLayoutType = () => {
		if ( isCustomLayout ) {
			return LAYOUT_VALUES.CUSTOM;
		}
		if ( textColumnHelper && ! mediaColumnHelper ) {
			return LAYOUT_VALUES.TEXT_ONLY;
		}

		if ( ! textColumnHelper || ! mediaColumnHelper ) {
			return LAYOUT_VALUES.CUSTOM;
		}

		const columnsAreOnTheSameRow = getColumnsAreOnTheSameRow();
		if ( ! columnsAreOnTheSameRow ) {
			if ( textColumnHelperIsFirst ) {
				return LAYOUT_VALUES.TEXT_WITH_MEDIA_BELOW;
			}
			return LAYOUT_VALUES.TEXT_WITH_MEDIA_ABOVE;
		}
		if ( columnsAreOnTheSameRow ) {
			if ( textColumnHelperIsFirst ) {
				return LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_RIGHT;
			}
			return LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_LEFT;
		}
	};

	const layoutTypeBasedOnStructure = getLayoutType();

	const [ layoutType, setLayoutType ] = useState(
		layoutTypeBasedOnStructure
	);

	const updateLayoutBasedOnStructure = () => {
		const currentLayoutType = getLayoutType();
		if ( layoutType !== currentLayoutType ) {
			setLayoutType( currentLayoutType );
		}
	};

	const timeoutRef = useRef( null );

	useEffect( () => {
		if ( timeoutRef.current ) {
			clearTimeout( timeoutRef.current );
		}
		if ( updatingLayout.current ) {
			return;
		}
		//this should work as a debounce. Can't use useDebounce because I can either cancel the request or call it when changes
		//appear but I want to extend the debounce duration which was not available for the _.debounce function. A isPending
		//property will be added in lodash v5 but until then we'll use this workaround.
		timeoutRef.current = setTimeout( updateLayoutBasedOnStructure, 100 );
	}, [ layoutTypeBasedOnStructure, selectedMedia ] );

	const setColumnWidth = ( widthByMedia, dataHelper ) => {
		if ( ! dataHelper ) {
			return;
		}
		activeRow.setProp( 'layout.equalWidth', false );
		_.each( widthByMedia, ( width, media ) => {
			const columnWidth = {
				type: COLUMN_WIDTH_TYPES_VALUES.CUSTOM,
				custom: width,
			};
			dataHelper.setStyle( 'columnWidth', columnWidth, {
				styledComponent: 'container',
				local: true,
				media,
			} );
		} );
	};

	const setOneColumnPerRowWidth = ( dataHelper ) => {
		setColumnWidth( COLUMN_SIZES_BY_MEDIA.ONE_PER_ROW, dataHelper );
	};
	const setTwoColumnsPerRowWidth = ( dataHelper ) => {
		setColumnWidth( COLUMN_SIZES_BY_MEDIA.TWO_PER_ROW, dataHelper );
	};

	const updateTextAndMediaWidth = ( newLayout, oldLayout ) => {
		switch ( newLayout ) {
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_LEFT:
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_RIGHT:
				if ( oldLayout !== newLayout ) {
					setTwoColumnsPerRowWidth( textColumnHelper );
					setTwoColumnsPerRowWidth( mediaColumnHelper );
				}
				break;
			case LAYOUT_VALUES.TEXT_ONLY:
				setOneColumnPerRowWidth( textColumnHelper );
				break;
		}

		if ( newLayout === LAYOUT_VALUES.TEXT_ONLY ) {
			if ( textColumnHelper ) {
				textColumnHelper.save();
			}
		} else {
			if ( textColumnHelper ) {
				textColumnHelper.save();
			}
			if ( mediaColumnHelper ) {
				mediaColumnHelper.save();
			}
		}
	};

	const changeLayoutTextToMediaAndText = ( newLayout, oldLayout ) => {
		const column = getMediaColumnByLayout( newLayout );

		let index = 0;
		switch ( newLayout ) {
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_RIGHT:
				index = 1;
				break;
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_LEFT:
				index = 0;
				break;
		}

		insertBlock( column, index, activeRowClientId, false );
		const newMediaBlockId = _.get( column, 'clientId' );
		mediaColumnHelper = activeRow.withClientId( newMediaBlockId );

		//this only sets the text style because the column helper is null at this point
		updateTextAndMediaWidth( newLayout, oldLayout );
	};

	const changeLayoutMoveElements = ( newLayout, oldLayout ) => {
		//if there the text node or mediaColumnHelper was not found exit function

		if ( ! ( textColumnHelper && mediaColumnHelper ) ) {
			return;
		}
		updateTextAndMediaWidth( newLayout, oldLayout );

		switch ( newLayout ) {
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_RIGHT:
				if ( textColumnHelper?.clientId ) {
					moveBlocksToPosition(
						[ textColumnHelper?.clientId ],
						activeRowClientId,
						activeRowClientId,
						0
					);
				}

				break;
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_LEFT:
				if ( mediaColumnHelper?.clientId ) {
					moveBlocksToPosition(
						[ mediaColumnHelper?.clientId ],
						activeRowClientId,
						activeRowClientId,
						0
					);
				}

				break;
		}
	};
	const changeLayoutFromCustom = ( newLayout, oldLayout ) => {
		let textColumn;
		let mediaColumn;

		// Columns no marker names are the hero's own still: its words the column holding a heading, its media one
		// holding a picture, a video or a collage (and no heading) — kept and marked, not replaced by the default's
		// words and picture, which lost what the hero said
		const columns = rows.flatMap( ( row ) => row.withChildren() );
		if ( ! textColumnHelper ) {
			textColumnHelper =
				columns.find( ( column ) =>
					holds( column, [ NamesOfBlocks.HEADING ] )
				) || null;
			textColumnHelper?.setProp(
				columnTypePath,
				COLUMN_TYPE_VALUES.TEXT
			);
		}
		if ( ! mediaColumnHelper && newLayout !== LAYOUT_VALUES.TEXT_ONLY ) {
			mediaColumnHelper =
				columns.find(
					( column ) =>
						column.clientId !== textColumnHelper?.clientId &&
						! holds( column, [ NamesOfBlocks.HEADING ] ) &&
						holds( column, MEDIA_PARTS )
				) || null;
			mediaColumnHelper?.setProp(
				columnTypePath,
				COLUMN_TYPE_VALUES.MEDIA
			);
		}
		// one row holds them: the media's (as getActiveRow), else the words'; a column in another row moves into it
		const kept = [ mediaColumnHelper, textColumnHelper ].filter( Boolean );
		if ( kept.length ) {
			activeRow = kept[ 0 ].withParent();
			activeRowClientId = activeRow?.clientId;
			for ( const column of kept ) {
				const from = getBlockRootClientId( column.clientId );
				if ( from && from !== activeRowClientId ) {
					moveBlocksToPosition(
						[ column.clientId ],
						from,
						activeRowClientId,
						0
					);
				}
			}
			activeRowColumns = activeRow.withChildren();
		}
		// a text only layout keeps no media column
		if ( newLayout === LAYOUT_VALUES.TEXT_ONLY ) {
			mediaColumnHelper = null;
		}

		if ( ! textColumnHelper ) {
			textColumn = getTextColumn();
			insertBlock( textColumn, 0, activeRowClientId, false );
			const newTextBlockId = _.get( textColumn, 'clientId' );
			textColumnHelper = activeRow.withClientId( newTextBlockId );
		}
		if ( ! mediaColumnHelper && newLayout !== LAYOUT_VALUES.TEXT_ONLY ) {
			mediaColumn = getMediaColumnByLayout( newLayout );
			insertBlock( mediaColumn, 0, activeRowClientId, false );
			const newMediaBlockId = _.get( mediaColumn, 'clientId' );
			mediaColumnHelper = activeRow.withClientId( newMediaBlockId );
		}

		//update the column width
		updateTextAndMediaWidth( newLayout, oldLayout );

		//se the row columns, if there are other columns they are deleted
		switch ( newLayout ) {
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_RIGHT:
				moveBlocksToPosition(
					[ textColumnHelper?.clientId ],
					activeRowClientId,
					activeRowClientId,
					0
				);

				break;
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_LEFT:
				moveBlocksToPosition(
					[ mediaColumnHelper?.clientId ],
					activeRowClientId,
					activeRowClientId,
					0
				);
				break;
		}

		//remove extra columns
		activeRowColumns.forEach( ( column ) => {
			const columnClientId = column?.clientId;
			if (
				columnClientId &&
				! (
					columnClientId === textColumnHelper?.clientId ||
					columnClientId === mediaColumnHelper?.clientId
				)
			) {
				removeBlock( columnClientId, false );
			}
		} );

		//remove other rows
		rows.forEach( ( row ) => {
			if ( row?.clientId && row?.clientId !== activeRowClientId ) {
				removeBlock( row?.clientId, false );
			}
		} );
	};

	// A layout chosen draws as Kubio's own of that layout, whatever the hero held before (a row with no space between
	// its columns, its words set left, a picture with square corners): media above or below, the columns centred one
	// over the other with the row's space between them and the words centred; media left or right, the columns
	// centred on each other with the space beside them (and between them where a phone stacks them), the picture's
	// corners rounded where it had none
	const MEDIAS = [ 'desktop', 'tablet', 'mobile' ];
	const ROW_SPACE = 2;
	const PICTURE_RADIUS = { value: 12, unit: 'px' };
	const findPart = ( dataHelper, name ) => {
		for ( const part of dataHelper?.withChildren() || [] ) {
			if ( part.blockName === name ) {
				return part;
			}
			const found = findPart( part, name );
			if ( found ) {
				return found;
			}
		}
		return null;
	};
	const tidyLayout = ( newLayout ) => {
		if ( ! activeRow || ! layoutIsTextWithMedia( newLayout ) ) {
			return;
		}
		let stacked = false;
		MEDIAS.forEach( ( media ) => {
			if ( stacked ) {
				activeRow.setProp( 'layout.horizontalAlign', 'center', {
					media,
				} );
			} else {
				activeRow.setProp( 'layout.verticalAlign', 'center', {
					media,
				} );
				if (
					! activeRow.getProp( 'layout.horizontalGap', 0, { media } )
				) {
					activeRow.setProp( 'layout.horizontalGap', ROW_SPACE, {
						media,
					} );
				}
			}
			if ( ! activeRow.getProp( 'layout.verticalGap', 0, { media } ) ) {
				activeRow.setProp( 'layout.verticalGap', ROW_SPACE, { media } );
			}
			if ( stacked && textColumnHelper ) {
				textColumnHelper.setStyle( 'textAlign', 'center', {
					styledComponent: 'inner',
					media,
				} );
			}
		} );
		activeRow.save();
		textColumnHelper?.save();
		const picture = findPart( mediaColumnHelper, NamesOfBlocks.IMAGE );
		// (over or under the words, centred in its column as they are: the image's own align, as its panel sets it)
		if ( stacked && picture ) {
			picture.setAttribute( 'align', 'center' );
			picture.setStyle( 'textAlign', 'center', {
				styledComponent: 'outer',
			} );
			picture.save();
		}
		if (
			! stacked &&
			picture &&
			! picture.getStyle( 'border.top.radius.left.value', null, {
				styledComponent: 'image',
			} )
		) {
			for ( const side of [ 'top', 'bottom' ] ) {
				for ( const corner of [ 'left', 'right' ] ) {
					picture.setStyle(
						`border.${ side }.radius.${ corner }`,
						PICTURE_RADIUS,
						{ styledComponent: 'image' }
					);
				}
			}
			picture.save();
		}
	};

	const fromMediaToTextOnly = () => {
		setOneColumnPerRowWidth( textColumnHelper );

		if ( mediaColumnHelper ) {
			removeBlock( mediaColumnHelper?.clientId, false );
		}

		textColumnHelper.save();
	};
	const handleChangeLayoutType = ( oldLayoutType, newLayoutType ) => {
		// if section is empty insert one of the variations
		if ( ! rows.length ) {
			// console.log('Empty rows');
			const layoutKey = isFrontPage
				? `FP${ newLayoutType }`
				: newLayoutType;

			const variation = find( HeroVariations, {
				name: layoutKey,
			} )?.innerBlocks;

			if ( variation ) {
				const nextRowBlock = refreshBlockStyleRefs(
					transformTemplateToBlock( variation[ 0 ] )
				);
				replaceInnerBlocks( heroDataHelper?.clientId, [
					nextRowBlock,
				] );
			}

			return;
		}

		updatingLayout.current = true;
		switch ( oldLayoutType ) {
			case LAYOUT_VALUES.TEXT_ONLY:
				if ( layoutIsTextWithMedia( newLayoutType ) ) {
					changeLayoutTextToMediaAndText(
						newLayoutType,
						oldLayoutType
					);
				}
				break;
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ABOVE:
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_BELOW:
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_LEFT:
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_RIGHT:
				const heroBlock = getBlock( heroDataHelper.clientId );
				const mediaBlocks = [
					NamesOfBlocks.IMAGE,
					NamesOfBlocks.VIDEO,
					NamesOfBlocks.MULTIPLE_IMAGES,
				];
				const columnBlockWithImage = findParentWithChildBlockName(
					heroBlock,
					NamesOfBlocks.COLUMN,
					mediaBlocks
				);
				let columnHelper = null;

				if ( columnBlockWithImage ) {
					columnHelper = heroDataHelper.findChildByClientId(
						columnBlockWithImage?.clientId
					);
				}
				const imageBlock = findBlockByName(
					[ heroBlock ],
					mediaBlocks
				);
				let imageHelper = null;
				if ( imageBlock ) {
					imageHelper = heroDataHelper.findChildByClientId(
						imageBlock?.clientId
					);
				}
				let pl, pr, pt, pb;

				// Swap padding in case of hero with left/right media
				if (
					[
						LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_LEFT,
						LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_RIGHT,
					].includes( newLayoutType )
				) {
					if ( columnHelper ) {
						pl = columnHelper.getStyle( 'padding.left.value', 0 );
						pr = columnHelper.getStyle( 'padding.right.value', 0 );

						if ( pl !== pr ) {
							columnHelper.setStyle( 'padding.left.value', pr );
							columnHelper.setStyle( 'padding.right.value', pl );
						}
					}
					if ( imageHelper ) {
						pl = imageHelper.getStyle( 'padding.left.value', 0 );
						pr = imageHelper.getStyle( 'padding.right.value', 0 );
						if ( pl !== pr ) {
							imageHelper.setStyle( 'padding.left.value', pr );
							imageHelper.setStyle( 'padding.right.value', pl );
						}
					}
				}


				if ( layoutIsTextWithMedia( newLayoutType ) ) {
					changeLayoutMoveElements( newLayoutType, oldLayoutType );
				}
				if ( newLayoutType === LAYOUT_VALUES.TEXT_ONLY ) {
					fromMediaToTextOnly();
				}

				break;
			case LAYOUT_VALUES.CUSTOM:
				changeLayoutFromCustom( newLayoutType, oldLayoutType );
				break;
		}
		tidyLayout( newLayoutType );
		updatingLayout.current = false;
	};

	const onChangeLayoutType = ( newLayout ) => {
		heroDataHelper.group( () => {
			handleChangeLayoutType( layoutType, newLayout );
			setLayoutType( newLayout );
		} );
	};

	const heroTypeItems = useMemo( () => {
		const layoutData = properties.layout;
		// the layouts offered, and the one the hero already has
		let options = layoutData.allOptions.filter(
			( option ) =>
				layoutData.options.includes( option ) ||
				option.value === layoutType
		);
		const values = layoutData.values;

		if ( layoutType !== values.CUSTOM ) {
			options = options.filter(
				( option ) => option.value !== values.CUSTOM
			);
		}
		const items = options.filter( ( item ) => {
			return _.get( item.visibilityByMedia, selectedMedia );
		} );

		return insertDummyItems( items );
	}, [ layoutType, selectedMedia ] );

	const heroLayout = {
		value: layoutType,
		onChange: onChangeLayoutType,
		options: heroTypeItems,
	};

	const getMediaValue = () => {
		if ( ! mediaColumnHelper ) {
			return null;
		}
		const mediaColumnHelperChildren = mediaColumnHelper.withChildren();
		if (
			! mediaColumnHelperChildren ||
			( mediaColumnHelperChildren &&
				mediaColumnHelperChildren.length !== 1 )
		) {
			return MEDIA_TYPE_VALUES.CUSTOM;
		}
		const mediaColumnHelperChild = _.get( mediaColumnHelperChildren, 0 );
		switch (
			mediaColumnHelperChild &&
			mediaColumnHelperChild?.block?.name
		) {
			case NamesOfBlocks.IMAGE:
				return NamesOfBlocks.IMAGE;
			case NamesOfBlocks.VIDEO:
				return NamesOfBlocks.VIDEO;
			case NamesOfBlocks.MULTIPLE_IMAGES:
				return NamesOfBlocks.MULTIPLE_IMAGES;
			default:
				return MEDIA_TYPE_VALUES.CUSTOM;
		}
	};

	const updateMediaTypeNoCustom = ( newMedia, oldMedia ) => {
		const mediaColumnHelperChildren = mediaColumnHelper.withChildren();
		let element = null;
		switch ( newMedia ) {
			case MEDIA_TYPE_VALUES.IMAGE:
				element = getMediaColumnImage();
				break;
			case MEDIA_TYPE_VALUES.VIDEO:
				element = getMediaColumnVideo();
				break;
			case MEDIA_TYPE_VALUES.IMAGE_SET:
				element = getMediaColumnMultipleImages();
				break;
		}

		mediaColumnHelperChildren.forEach( ( columnChild ) => {
			if ( columnChild?.block?.name === oldMedia ) {
				replaceBlock( columnChild.clientId, element );
			}
		} );
	};
	const updateMediaTypeCustom = ( newMediaElementName ) => {
		const mediaColumnHelperChildren = mediaColumnHelper.withChildren();

		let element;
		mediaColumnHelperChildren.forEach( ( columnChild ) => {
			if ( columnChild?.block?.name === newMediaElementName ) {
				element = getBlock( columnChild.clientId );
			}
		} );
		if ( ! element ) {
			switch ( newMediaElementName ) {
				case MEDIA_TYPE_VALUES.IMAGE:
					element = getMediaColumnImage();
					break;
				case MEDIA_TYPE_VALUES.VIDEO:
					element = getMediaColumnVideo();
					break;
				case MEDIA_TYPE_VALUES.IMAGE_SET:
					element = getMediaColumnMultipleImages();
					break;
			}
		}

		replaceInnerBlocks( mediaColumnHelper?.clientId, [ element ], false );
	};

	const mediaValueBasedOnStructure = getMediaValue();

	const [ mediaValue, setMediaValue ] = useState( getMediaValue() );

	useEffect( () => {
		if ( mediaValueBasedOnStructure !== mediaValue ) {
			setMediaValue( mediaValueBasedOnStructure );
		}
	}, [ mediaValueBasedOnStructure ] );

	const handleChangeMediaValue = ( newMedia ) => {
		const oldMedia = mediaValue;
		switch ( oldMedia ) {
			case MEDIA_TYPE_VALUES.IMAGE:
			case MEDIA_TYPE_VALUES.VIDEO:
			case MEDIA_TYPE_VALUES.IMAGE_SET:
				if ( newMedia !== MEDIA_TYPE_VALUES.CUSTOM ) {
					updateMediaTypeNoCustom( newMedia, oldMedia );
				}
				break;
			case MEDIA_TYPE_VALUES.CUSTOM:
				updateMediaTypeCustom( newMedia, oldMedia );
				break;
		}
	};
	const mediaTypeItems = ( () => {
		const mediaType = properties.mediaType;
		let options = mediaType.options;
		const values = mediaType.values;
		// the media type the hero already has
		if ( mediaValue === values.IMAGE_SET ) {
			options = withCurrentOption(
				options,
				mediaValue,
				__( 'Image Collage', 'kubio' )
			);
		}
		if ( mediaValue !== values.CUSTOM ) {
			options = options.filter(
				( option ) => option.value !== values.CUSTOM
			);
		}

		return options;
	} )();

	const onChangeMediaType = ( newMedia ) => {
		handleChangeMediaValue( newMedia );
		setMediaValue( newMedia );
	};

	const mediaType = {
		value: mediaValue,
		onChange: onChangeMediaType,
		options: mediaTypeItems,
	};
	return {
		mediaColumnHelperExists: !! mediaColumnHelper,
		heroLayout,
		mediaType,
	};
};

const HeroCompose = withComputedData( useComputed );

const HeroLayout = HeroCompose( HeroLayout_ );

export { HeroLayout };
