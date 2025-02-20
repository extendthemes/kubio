import { useDemoSitesData } from '../../../contexts';
import { useDemoPartsList } from '../use-demo-parts-list';
import { memo, useCallback, useMemo, useState } from '@wordpress/element';
import {
	FreeProSeparator,
	FreeProToggle,
	freeProValues,
} from '../../../common';
import { __ } from '@wordpress/i18n';
import { PagesList } from '../pages-list';
import _ from 'lodash';
import { useScrollToSelectedDemoPart } from './use-scroll-to-selected-demo-part';

const ContentWithFreePro = memo( () => {
	const { currentDemoSite, onSelectDemo } = useDemoSitesData();
	const {
		currentDemoParts,
		relatedDemoParts,
		setSelectedDemoPart,
		selectedDemoPart,
	} = useDemoPartsList();

	const showRelatedDemoParts = !! relatedDemoParts;

	const relatedDemoSite = currentDemoSite?.relatedDemoSite;

	useScrollToSelectedDemoPart( selectedDemoPart );

	const proDemoSite = useMemo( () => {
		return currentDemoSite?.isPro ? currentDemoSite : relatedDemoSite;
	}, [ currentDemoSite, relatedDemoSite ] );

	const freeDemoSite = useMemo( () => {
		return currentDemoSite === proDemoSite
			? relatedDemoSite
			: currentDemoSite;
	}, [ currentDemoSite, proDemoSite ] );

	const proDemoParts = useMemo( () => {
		if ( currentDemoSite.isPro ) {
			return currentDemoParts;
		}
		if ( ! currentDemoSite.isPro && ! relatedDemoParts ) {
			return currentDemoParts;
		}
		if (
			! currentDemoSite.isPro &&
			currentDemoSite?.relatedDemoSite &&
			relatedDemoParts
		) {
			return relatedDemoParts;
		}
	}, [ currentDemoParts, currentDemoSite, relatedDemoParts ] );

	const freeDemoParts = useMemo( () => {
		if ( ! showRelatedDemoParts ) {
			return null;
		}

		//return the other demoParts as the free version
		if ( currentDemoParts && relatedDemoParts ) {
			return proDemoParts === currentDemoParts
				? relatedDemoParts
				: currentDemoParts;
		}
		return null;
	}, [ showRelatedDemoParts, proDemoParts ] );

	const proIsSelected = useMemo( () => {
		return currentDemoParts === proDemoParts;
	}, [ proDemoParts, currentDemoParts ] );

	const freeIsSelected = ! proIsSelected;

	const onSelectProDemoParts = useCallback(
		( item ) => {
			if ( ! proIsSelected ) {
				onSelectDemo( proDemoSite?.slug, item );
				return;
			}
			setSelectedDemoPart( item );
		},
		[ setSelectedDemoPart, proIsSelected, proDemoSite ]
	);

	const onSelectFreeDemoParts = useCallback(
		( item ) => {
			if ( ! freeIsSelected ) {
				onSelectDemo( freeDemoSite?.slug, item );
				return;
			}
			setSelectedDemoPart( item );
		},
		[ setSelectedDemoPart, freeIsSelected, freeDemoSite ]
	);

	if ( ! relatedDemoParts ) {
		return <></>;
	}

	return (
		<>
			<FreeProSeparator label={ __( 'FREE', 'kubio' ) } />

			<PagesList
				list={ freeDemoParts }
				onSelect={ onSelectFreeDemoParts }
				value={ selectedDemoPart }
			/>

			<FreeProSeparator
				label={ __( 'PRO', 'kubio' ) }
				className="kubio-predefined-layouts__free-pro-separator--second"
			/>

			<PagesList
				list={ proDemoParts }
				onSelect={ onSelectProDemoParts }
				value={ selectedDemoPart }
			/>
		</>
	);
} );

export { ContentWithFreePro };
