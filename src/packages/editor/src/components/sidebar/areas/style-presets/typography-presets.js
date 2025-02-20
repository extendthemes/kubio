import { STORE_KEY } from '@kubio/constants';
import { KubioPanelBody } from '@kubio/controls';
import { useGlobalDataStyle } from '@kubio/global-data';
import { Icon, Tooltip } from '@wordpress/components';
import { useDispatch } from '@wordpress/data';
import { useCallback, useMemo, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { check, cog } from '@wordpress/icons';
import _ from 'lodash';
import { typographyPresets as defaultTypographyPresets } from './config';
import { PresetList } from './preset-list';

const TypographyPresetsWithPanel = () => {
	const { clearSelectedBlock } = useDispatch( 'core/block-editor' );
	const { openSidebar } = useDispatch( STORE_KEY ) || {};

	const onClickAdvanced = () => {
		clearSelectedBlock().then( () => {
			openSidebar( 'document/general-settings/typography' );
		} );
	};
	return (
		<KubioPanelBody
			title={
				<>
					<span>{ __( 'Typography Presets', 'kubio' ) }</span>
					<Tooltip text={ __( 'Advanced Settings', 'kubio' ) }>
						<div className="kubio-style-preset-list__cog">
							<Icon icon={ cog } onClick={ onClickAdvanced } />
						</div>
					</Tooltip>
				</>
			}
			className="kubio-style-preset-panel"
			initialOpen={ true }
		>
			<TypographyPresets />
		</KubioPanelBody>
	);
};
const TypographyPresets = () => {
	const { mergedPresets, bodyTypographyHolders, onSelectPreset } =
		useTypographyData();
	return (
		<PresetList>
			{ mergedPresets.map( ( preset, index ) => {
				return (
					<TypographyPresetItem
						key={ index }
						preset={ preset }
						index={ index }
						bodyTypographyHolders={ bodyTypographyHolders }
						onSelect={ onSelectPreset }
					/>
				);
			} ) }
		</PresetList>
	);
};

const useTypographyData = ( {
	typographyPresets = defaultTypographyPresets,
} = {} ) => {
	const { globalStyle } = useGlobalDataStyle();
	const bodyTypographyHolders = useMemo(
		() =>
			globalStyle.getStyle(
				'typography.holders',
				{},
				{
					styledComponent: 'body',
				}
			),
		[ globalStyle ]
	);

	const currentTypographyPreset = useMemo( () => {
		const preset = {};
		_.each( bodyTypographyHolders, ( value, key ) => {
			if ( key === 'input' ) {
				return;
			}
			_.set( preset, key, _.pick( value, [ 'family', 'weight' ] ) );
		} );

		return preset;
	}, [ bodyTypographyHolders ] );

	const initialGeneralTypographyPresetRef = useRef( currentTypographyPreset );

	const hasChangesRef = useRef( false );

	const mergedPresets = useMemo( () => {
		const initialGeneralTypographyPreset =
			initialGeneralTypographyPresetRef.current;

		const currentTypographyIsCustom = ! typographyPresets.find(
			( preset ) => {
				let sameFamily = true;
				_.each( preset, ( value, key ) => {
					if (
						value.family !==
						_.get( initialGeneralTypographyPreset, [
							key,
							'family',
						] )
					) {
						sameFamily = false;
					}
				} );
				return sameFamily;
			}
		);
		if ( ! currentTypographyIsCustom ) {
			return typographyPresets;
		}
		const initialTypography = {
			isCustom: true,
			...initialGeneralTypographyPreset,
		};

		return [ initialTypography ].concat( typographyPresets );
	}, [] );

	const onSelectPreset = useCallback(
		( preset ) => {
			hasChangesRef.current = true;
			globalStyle.setStyle( 'typography.holders', _.cloneDeep( preset ), {
				styledComponent: 'body',
			} );
		},
		[ globalStyle ]
	);

	return {
		mergedPresets,
		bodyTypographyHolders,
		currentTypographyPreset,
		onSelectPreset,
	};
};

const TypographyPresetItem = ( {
	preset,
	index,
	bodyTypographyHolders,
	onSelect,
} ) => {
	const headingFamily = preset.h1.family;
	const headingStyle = {
		fontFamily: headingFamily,
	};
	const paragraphFamily = preset.p.family;

	const paragraphStyle = {
		fontFamily: paragraphFamily,
	};

	const currentHeadingFamily = _.get( bodyTypographyHolders, 'h1.family' );
	const currentParagraphFamily = _.get( bodyTypographyHolders, 'p.family' );

	const headingLinkRef = useRef();
	const paragraphLinkRef = useRef();

	const onHeadingStyleLoaded = useCallback( () => {
		if ( headingLinkRef.current?.rel ) {
			headingLinkRef.current.rel = 'stylesheet';
		}
	}, [] );
	const onParagraphStyleLoaded = useCallback( () => {
		if ( paragraphLinkRef.current?.rel ) {
			paragraphLinkRef.current.rel = 'stylesheet';
		}
	}, [] );
	const onSelectPreset = () => {
		onSelect( preset );
	};

	const isActive =
		currentHeadingFamily === headingFamily &&
		currentParagraphFamily === paragraphFamily;

	// const tooltipText = useMemo(() => {
	// 	const holdersByFamily = {};
	// 	_.each(preset, ({ family }, holder) => {
	// 		if (holder === 'isCustom' || holder === 'input') {
	// 			return;
	// 		}
	// 		if (!holdersByFamily[family]) {
	// 			holdersByFamily[family] = [];
	// 		}
	//
	// 		holdersByFamily[family].push(holder);
	// 	});
	// 	const elements = [];
	//
	// 	const holdersOrder = [
	// 		'h1',
	// 		'h2',
	// 		'h3',
	// 		'h4',
	// 		'h5',
	// 		'h6',
	// 		'p',
	// 		'lead',
	// 		'a',
	// 	];
	// 	_.each(holdersByFamily, (holders, fontFamily) => {
	// 		const sortedHolders = _.sortBy(holders, (holder) =>
	// 			_.indexOf(holdersOrder, holder)
	// 		);
	// 		const holdersText = sortedHolders.join('/');
	// 		elements.push(`${holdersText} - ${fontFamily}`);
	// 	});
	//
	// 	const sortedElements = _.orderBy(
	// 		elements,
	// 		(element) => element.length,
	// 		['desc']
	// 	);
	// 	return (
	// 		<div className="kubio-style-preset-list__typography__tooltip">
	// 			{sortedElements.map((element, index) => (
	// 				<div key={index}>{element}</div>
	// 			))}
	// 		</div>
	// 	);
	// }, [preset]);
	return (
		<PresetList.Item
			key={ index }
			isActive={ isActive }
			onClick={ onSelectPreset }
		>
			<link
				href={ `https://fonts.googleapis.com/css?family=${ headingFamily }&display=swap` }
				rel="preload"
				as="style"
				ref={ headingLinkRef }
				onLoad={ onHeadingStyleLoaded }
			/>
			<link
				href={ `https://fonts.googleapis.com/css?family=${ paragraphFamily }&display=swap` }
				rel="preload"
				as="style"
				ref={ paragraphLinkRef }
				onLoad={ onParagraphStyleLoaded }
			/>
			<div className="kubio-style-preset-list__typography">
				{ preset.isCustom && (
					<div className="kubio-style-preset-list__typography__custom">
						{ __( 'Custom', 'kubio' ) }
					</div>
				) }
				<span className="kubio-style-preset-list__typography__heading-container">
					<h2 style={ headingStyle }>{ headingFamily }</h2>
					{ isActive && (
						<div className="kubio-style-preset-list__check">
							<Icon icon={ check } />
						</div>
					) }
				</span>

				<p style={ paragraphStyle }>{ paragraphFamily }</p>
			</div>
		</PresetList.Item>
	);
};

export {
	PresetList,
	TypographyPresetItem,
	TypographyPresets,
	TypographyPresetsWithPanel,
	useTypographyData,
};
