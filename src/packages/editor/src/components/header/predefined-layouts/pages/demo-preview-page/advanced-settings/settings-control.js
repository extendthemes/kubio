import { PredefinedLayoutsAdvancedSettings } from './index';
import { memo, useEffect, useMemo, useRef, useState } from '@wordpress/element';
import { ToggleControl } from '@kubio/controls';
import { __ } from '@wordpress/i18n';
import { useDemoPartsImport } from '../demo-part-importer';
import { useDemoSitesData } from '../../../contexts';
import { getGlobalContentByDemoPart } from '../../../store';
import _ from 'lodash';
import { ColorPalettePreviewer } from './color-palette-previewer';
import { useDemoPartsList } from '../use-demo-parts-list';
import { TypographyPreviewer } from './typography-previewer';
import { FontLoader } from '../../../common';

const SettingsControl = memo( ( { isOpen } ) => {
	const [ globalData, setGlobalData ] = useState();

	const { selectedDemoPart } = useDemoPartsList();

	useEffect( () => {
		async function retrieveGlobalData() {
			const globalData =
				await getGlobalContentByDemoPart( selectedDemoPart );
			if ( globalData ) {
				setGlobalData( globalData );
			}
		}
		retrieveGlobalData();
	}, [ selectedDemoPart ] );

	const colorPalette = useMemo( () => {
		return globalData?.colors;
	}, [ globalData ] );

	const generalTypography = useMemo( () => {
		const globalTypographyPath =
			'globalStyle.style.descendants.body.typography';
		return _.get( globalData, globalTypographyPath );
	}, [ globalData ] );

	const innerDivRef = useRef();

	const containerStyle = useMemo( () => {
		if ( ! isOpen )
			return {
				height: 0,
			};

		const innerDivHeight = innerDivRef?.current?.offsetHeight;
		return {
			height: `${ innerDivHeight }px`,
		};
	}, [ isOpen ] );

	const usedFamilies = useMemo( () => {
		const families = [];
		const fonts = _.get( globalData, [ 'fonts', 'google' ], [] );
		fonts.forEach( ( { family } ) => {
			if ( ! families.includes( family ) ) {
				families.push( family );
			}
		} );

		return families;
	}, [ globalData ] );

	return (
		<PredefinedLayoutsAdvancedSettings.Fill>
			<div
				className="kubio-predefined-layouts__preview-page__advanced-settings__control"
				style={ containerStyle }
			>
				<div
					ref={ innerDivRef }
					className="kubio-predefined-layouts__preview-page__advanced-settings__control__inner"
				>
					<table className="kubio-predefined-layouts__preview-page__advanced-settings__global-data">
						<tbody>
							<ColorPalettePreviewer
								colorPalette={ colorPalette }
							/>
							<TypographyPreviewer
								typography={ generalTypography }
							/>
						</tbody>
					</table>
				</div>
			</div>
			<FontLoader fontsToLoad={ usedFamilies } />
		</PredefinedLayoutsAdvancedSettings.Fill>
	);
} );

export { SettingsControl };
