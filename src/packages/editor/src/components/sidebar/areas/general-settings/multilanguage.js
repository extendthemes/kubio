import { __ } from '@wordpress/i18n';
import _ from 'lodash';
import { PanelBody, SelectControl } from '@wordpress/components';
import {
	BordersAndRadiusControl,
	RangeWithUnitControl,
	ToggleControl,
	ColorIndicatorPopover,
	ToggleControlWithPath,
	ColorWithPath,
	BoxControl,
} from '@kubio/controls';
import { WithDataPathTypes } from '@kubio/core';
import SubSidebarArea from '../../subsidebar-area';
import { useGlobalDataSetting, useGlobalDataStyle } from '@kubio/global-data';
import { langDisplayOptions, langDefaultProps } from './config';

import { getBackendData } from '@kubio/utils';

const styledOuter = 'language-selector-outer';
const styledFlagsContainer = 'language-selector-flags-container';
const styledFlags = 'language-selector-flags';
const styledNames = 'language-selector-names';
const languageSelectorStyledComponent = 'language-selector';
const MultilanguagePanel = () => {
	const isWpmlActive = getBackendData( 'multilanguage.isWpmlActive' );
	const isPolylangActive = getBackendData( 'multilanguage.isPolylangActive' );

	const { globalStyle, resetToInitialData } = useGlobalDataStyle();

	const multilanguageProps = globalStyle.getProp( 'multilanguage', {} );

	const mergedMultilanguageProps = _.merge(
		{},
		langDefaultProps,
		multilanguageProps
	);
	const { show, displayAs, showFlags, showNames } = mergedMultilanguageProps;

	const onShowChange = ( value ) => {
		globalStyle.setProp( 'multilanguage.show', value );
		globalStyle.setStyle( 'display', value ? 'block' : 'none', {
			styledComponent: styledOuter,
		} );
	};

	const onChangeFlags = ( value ) => {
		globalStyle.setProp( 'multilanguage.showFlags', value );
		globalStyle.setStyle(
			'display',
			value ? 'inline-block !important' : 'none',
			{
				styledComponent: styledFlags,
			}
		);
	};

	const onChangeNames = ( value ) => {
		globalStyle.setProp( 'multilanguage.showNames', value );
		globalStyle.setStyle(
			'display',
			value ? 'inline-block !important' : 'none',
			{
				styledComponent: styledNames,
			}
		);
	};

	return (
		<PanelBody title={ __( 'Language Selector Properties', 'kubio' ) }>
			<ToggleControl
				label={ __( 'Show language selector', 'kubio' ) }
				value={ show }
				onChange={ onShowChange }
			/>

			{ show && (
				<>
					{ isPolylangActive && (
						<SelectControl
							options={ langDisplayOptions }
							label={ __( 'Display as', 'kubio' ) }
							type={ WithDataPathTypes.ATTRIBUTE }
							value={ displayAs }
							onChange={ ( value ) => {
								globalStyle.setProp(
									'multilanguage.displayAs',
									value
								);
							} }
						/>
					) }

					<ColorIndicatorPopover
						label={ __( 'Background color', 'kubio' ) }
						showReset={ true }
						value={ globalStyle.getStyle(
							'background.color',
							'white',
							{
								styledComponent: styledOuter,
							}
						) }
						onReset={ () => {
							globalStyle.getStyle( 'background.color', null, {
								styledComponent: styledOuter,
								unset: true,
							} );
						} }
						onChange={ ( value ) => {
							globalStyle.setStyle(
								'background.color',
								value + ' !important',
								{
									styledComponent: styledOuter,
								}
							);
						} }
					/>

					{ ( displayAs === 'flags' || isWpmlActive ) && (
						<>
							<ToggleControl
								label={ __( 'Show flags', 'kubio' ) }
								//path="showFlags"
								value={ showFlags }
								onChange={ onChangeFlags }
								disabled={ ! showNames }
							/>
							<ToggleControl
								label={ __( 'Show names', 'kubio' ) }
								value={ showNames }
								onChange={ onChangeNames }
								disabled={ ! showFlags }
							/>
						</>
					) }

					<BordersAndRadiusControl
						value={ globalStyle.getStyle( 'border', null, {
							styledComponent: styledOuter,
						} ) }
						onChange={ ( value ) => {
							globalStyle.setStyle( 'border', value, {
								styledComponent: styledOuter,
							} );
						} }
						onReset={ () => {
							globalStyle.setStyle( 'border', null, {
								styledComponent: styledOuter,
								unset: true,
							} );
						} }
						showBorder={ false }
					/>

					<RangeWithUnitControl
						label={ __( 'Top offset', 'kubio' ) }
						//units={sizeUnitsOptions}
						value={ globalStyle.getStyle( 'top', 150, {
							styledComponent: languageSelectorStyledComponent,
						} ) }
						onChange={ ( value ) => {
							globalStyle.setStyle( 'top', value, {
								styledComponent:
									languageSelectorStyledComponent,
							} );
						} }
						max={ 300 }
						onReset={ () => {
							globalStyle.setStyle( 'top', null, {
								styledComponent:
									languageSelectorStyledComponent,
								unset: true,
							} );
						} }
					/>

					<BoxControl
						label={ __( 'Flags padding', 'kubio' ) }
						values={ globalStyle.getStyle( 'padding', null, {
							styledComponent: styledFlagsContainer,
						} ) }
						onChange={ ( newValue ) => {
							globalStyle.setStyle( 'padding', newValue, {
								styledComponent: styledFlagsContainer,
							} );
						} }
						onReset={ () =>
							globalStyle.setStyle( 'padding', null, {
								styledComponent: styledFlagsContainer,
								unset: true,
							} )
						}
					/>
				</>
			) }
		</PanelBody>
	);
};

export default function Multilanguage( { parentAreaIdentifier } ) {
	return (
		<SubSidebarArea
			title={ __( 'Multi language', 'kubio' ) }
			parentAreaIdentifier={ parentAreaIdentifier }
			areaIdentifier={ `${ parentAreaIdentifier }/multilanguage` }
		>
			<MultilanguagePanel />
		</SubSidebarArea>
	);
}
