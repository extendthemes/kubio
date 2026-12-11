import { KubioPanelBody } from '@kubio/controls';
import { useGlobalDataStyle } from '@kubio/global-data';
import { Icon } from '@wordpress/components';
import { useCallback, useMemo, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { check } from '@wordpress/icons';
import _ from 'lodash';
import { typographyPresets as defaultTypographyPresets } from './config';
import { PresetList } from './preset-list';
import { usePresetFonts } from './preset-fonts';

const TypographyPresetsWithPanel = () => {
	return (
		<KubioPanelBody
			title={
				<>
					<span>{ __( 'Typography Presets', 'kubio' ) }</span>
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
	usePresetFonts( mergedPresets );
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
	}, [ typographyPresets ] );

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

	const onSelectPreset = () => {
		onSelect( preset );
	};

	const isActive =
		currentHeadingFamily === headingFamily &&
		currentParagraphFamily === paragraphFamily;

	return (
		<PresetList.Item
			key={ index }
			isActive={ isActive }
			onClick={ onSelectPreset }
		>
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
