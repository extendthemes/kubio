import { STORE_KEY } from '@kubio/constants';
import { GutentagSelectControl, SelectWithIconControl } from '@kubio/controls';
import {
	useActiveMedia,
	useGroupDispatch,
	withComputedData,
} from '@kubio/core';
import { columnWidth as columnWidthType } from '@kubio/style-manager';
import {
	refreshBlockStyleRefs,
	findBlockByName,
	transformTemplateToBlock,
	findParentWithChildBlockName,
} from '@kubio/utils';
import { useDispatch, useSelect } from '@wordpress/data';
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import _, { find } from 'lodash';
import NamesOfBlocks from '../../../../../blocks-list';
import { columnTypePath, COLUMN_TYPE_VALUES } from '../../../../config';
import { HeroVariations } from '../../../../variations';
import { insertDummyItems, layoutDefaults, properties } from './config';

const HeroLayout_ = ( { computed } ) => {
	const { heroLayout, mediaType, mediaColumnHelperExists } = computed;

	return (
		<>
			<SelectWithIconControl
				label={ __( 'Hero layout', 'kubio' ) }
				utmSource={ 'hero-layout' }
				{ ...heroLayout }
			/>
			{ mediaColumnHelperExists && (
				<GutentagSelectControl
					label={ 'Media Type' }
					{ ...mediaType }
				/>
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
		case LAYOUT_VALUES.TEXT_WITH_MEDIA_BELOW:
		case LAYOUT_VALUES.TEXT_WITH_MEDIA_ABOVE:
			column = getMediaColumnTopBottom();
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
	const { getBlock, isFrontPage, getBlocks } = useSelect( ( select ) => {
		// eslint-disable-next-line no-shadow
		const { getBlock, getBlocks } = select( 'core/block-editor' );
		return {
			getBlock,
			getBlocks,
			isFrontPage: select( STORE_KEY )?.getIsFrontPage?.() || false,
		};
	} );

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

	const getIsCustomLayout = () => {
		if ( rows.length > 1 ) {
			return true;
		}

		let extraColumns = false;
		if ( rowDataHelper ) {
			const columnsDataHelper = rowDataHelper.withChildren();
			columnsDataHelper.forEach( ( column ) => {
				if ( ! column.getProp( columnTypePath ) ) {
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

	const activeRow = getActiveRow();
	const activeRowClientId = activeRow?.clientId;
	const activeRowColumns = activeRow ? activeRow.withChildren() : [];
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
		const layoutTypeBasedOnStructure = getLayoutType();
		if ( layoutType !== layoutTypeBasedOnStructure ) {
			setLayoutType( layoutTypeBasedOnStructure );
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

	const setColumnWidth = async ( widthByMedia, dataHelper ) => {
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

	const setOneColumnPerRowWidth = async ( dataHelper ) => {
		await setColumnWidth( COLUMN_SIZES_BY_MEDIA.ONE_PER_ROW, dataHelper );
	};
	const setTwoColumnsPerRowWidth = async ( dataHelper ) => {
		await setColumnWidth( COLUMN_SIZES_BY_MEDIA.TWO_PER_ROW, dataHelper );
	};

	const updateTextAndMediaWidth = async ( newLayout, oldLayout ) => {
		switch ( newLayout ) {
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ABOVE:
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_BELOW:
				await setOneColumnPerRowWidth( textColumnHelper );
				await setOneColumnPerRowWidth( mediaColumnHelper );
				break;
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_LEFT:
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_RIGHT:
				if ( oldLayout !== newLayout ) {
					await setTwoColumnsPerRowWidth( textColumnHelper );
					await setTwoColumnsPerRowWidth( mediaColumnHelper );
				}
				break;
			case LAYOUT_VALUES.TEXT_ONLY:
				await setOneColumnPerRowWidth( textColumnHelper );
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

	const changeLayoutTextToMediaAndText = async ( newLayout, oldLayout ) => {
		const column = getMediaColumnByLayout( newLayout );

		let index = 0;
		switch ( newLayout ) {
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_RIGHT:
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_BELOW:
				index = 1;
				break;
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_LEFT:
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ABOVE:
				index = 0;
				break;
		}
		//this only sets the text style because the column helper is null at this point
		await updateTextAndMediaWidth( newLayout, oldLayout );

		await insertBlock( column, index, activeRowClientId, false );

		const newMediaBlockId = _.get( column, 'clientId' );
		mediaColumnHelper = activeRow.withClientId( newMediaBlockId );
	};

	const changeLayoutMoveElements = async ( newLayout, oldLayout ) => {
		//if there the text node or mediaColumnHelper was not found exit function

		if ( ! ( textColumnHelper && mediaColumnHelper ) ) {
			return;
		}
		await updateTextAndMediaWidth( newLayout, oldLayout );

		switch ( newLayout ) {
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_RIGHT:
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_BELOW:
				if ( textColumnHelper?.clientId ) {
					await moveBlocksToPosition(
						[ textColumnHelper?.clientId ],
						activeRowClientId,
						activeRowClientId,
						0
					);
				}

				break;
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_LEFT:
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ABOVE:
				if ( mediaColumnHelper?.clientId ) {
					await moveBlocksToPosition(
						[ mediaColumnHelper?.clientId ],
						activeRowClientId,
						activeRowClientId,
						0
					);
				}

				break;
		}
	};
	const changeLayoutFromCustom = async ( newLayout, oldLayout ) => {
		let textColumn;
		let mediaColumn;

		if ( ! textColumnHelper ) {
			textColumn = getTextColumn();
			await insertBlock( textColumn, 0, activeRowClientId, false );
			const newTextBlockId = _.get( textColumn, 'clientId' );
			textColumnHelper = activeRow.withClientId( newTextBlockId );
		}
		if ( ! mediaColumnHelper && newLayout !== LAYOUT_VALUES.TEXT_ONLY ) {
			mediaColumn = getMediaColumnByLayout( newLayout );
			await insertBlock( mediaColumn, 0, activeRowClientId, false );
			const newMediaBlockId = _.get( mediaColumn, 'clientId' );
			mediaColumnHelper = activeRow.withClientId( newMediaBlockId );
		}

		//update the column width
		await updateTextAndMediaWidth( newLayout, oldLayout );

		//se the row columns, if there are other columns they are deleted
		switch ( newLayout ) {
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_RIGHT:
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_BELOW:
				moveBlocksToPosition(
					[ textColumnHelper?.clientId ],
					activeRowClientId,
					activeRowClientId,
					0
				);

				break;
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ON_LEFT:
			case LAYOUT_VALUES.TEXT_WITH_MEDIA_ABOVE:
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

	const fromMediaToTextOnly = async () => {
		await setOneColumnPerRowWidth( textColumnHelper );

		if ( mediaColumnHelper ) {
			await removeBlock( mediaColumnHelper?.clientId, false );
		}

		textColumnHelper.save();
	};
	const handleChangeLayoutType = async ( oldLayoutType, newLayoutType ) => {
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
					await changeLayoutTextToMediaAndText(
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

				// Swap padding in case of hero with above/below media
				if (
					[
						LAYOUT_VALUES.TEXT_WITH_MEDIA_ABOVE,
						LAYOUT_VALUES.TEXT_WITH_MEDIA_BELOW,
					].includes( newLayoutType )
				) {
					if ( columnHelper ) {
						pt = columnHelper.getStyle( 'padding.top.value', 0 );
						pb = columnHelper.getStyle( 'padding.bottom.value', 0 );

						if ( pt !== pb ) {
							columnHelper.setStyle( 'padding.top.value', pb );
							columnHelper.setStyle( 'padding.bottom.value', pt );
						}
					}
					if ( imageHelper ) {
						pt = imageHelper.getStyle( 'padding.top.value', 0 );
						pb = imageHelper.getStyle( 'padding.bottom.value', 0 );
						if ( pt !== pb ) {
							imageHelper.setStyle( 'padding.top.value', pb );
							imageHelper.setStyle( 'padding.bottom.value', pt );
						}
					}
				}

				if ( layoutIsTextWithMedia( newLayoutType ) ) {
					await changeLayoutMoveElements(
						newLayoutType,
						oldLayoutType
					);
				}
				if ( newLayoutType === LAYOUT_VALUES.TEXT_ONLY ) {
					await fromMediaToTextOnly();
				}

				break;
			case LAYOUT_VALUES.CUSTOM:
				await changeLayoutFromCustom( newLayoutType, oldLayoutType );
				break;
		}
		updatingLayout.current = false;
	};

	const applyGroupDispatch = useGroupDispatch();
	const onChangeLayoutType = ( newLayout ) => {
		heroDataHelper.group( () => {
			applyGroupDispatch( () => {
				setLayoutType( newLayout );
				return handleChangeLayoutType( layoutType, newLayout );
			} );
		} );
	};

	const heroTypeItems = useMemo( () => {
		const layoutData = properties.layout;
		let options = layoutData.options;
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
