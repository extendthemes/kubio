import { STORE_KEY as KUBIO_STORE_KEY, STORE_KEY } from '@kubio/constants';
import { useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

import SubSidebarArea from '../../subsidebar-area';

import { SiteLeadsPanel } from './site-leads-panel';
import { getBackendData } from '@kubio/utils';
import classnames from 'classnames';

const ContactSettingsWrapper = ( { areaIdentifier } ) => {
	const { currentSidebar } = useSelect( ( select ) => {
		return {
			currentSidebar: select( STORE_KEY ).getEditorOpenedSidebar(),
		};
	}, [] );

	const shouldRender = currentSidebar?.endsWith( areaIdentifier );
	return (
		<>
			{ shouldRender && (
				<>
					<SiteLeadsPanel />
				</>
			) }
		</>
	);
};

export default function ContactSettingsArea( { parentAreaIdentifier } ) {
	const AREA_IDENTIFIER = `${ parentAreaIdentifier }/contact-settings`;
	const allowSiteLeadsRecommendations = getBackendData(
		'allowSiteLeadsRecommendations'
	);
	if ( ! allowSiteLeadsRecommendations ) {
		return <></>;
	}
	return (
		<>
			<SubSidebarArea
				title={
					<div
						className={ classnames(
							'kubio-contact-settings-accordion-title'
						) }
					>
						<CallIcon />
						<span>{ __( 'Contact Settings', 'kubio' ) }</span>
					</div>
				}
				areaIdentifier={ AREA_IDENTIFIER }
			>
				<ContactSettingsWrapper areaIdentifier={ AREA_IDENTIFIER } />
			</SubSidebarArea>
		</>
	);
}

const CallIcon = () => {
	return (
		<svg fill="none" viewBox="0 0 39 39" xmlns="http://www.w3.org/2000/svg">
			<circle
				className="color-element"
				cx="19.439"
				cy="19.439"
				r="19.439"
				fill="var(--sl-channels-background, currentColor)"
			></circle>
			<path
				d="M28.465 23.99c-1.641-.15-3.133-.597-4.625-1.194-.746-.298-1.64 0-1.939.746l-1.044 1.79c-3.133-1.64-5.669-4.326-7.31-7.31l1.94-1.044c.745-.298 1.044-1.193.745-1.94-.596-1.49-1.044-3.132-1.193-4.624 0-.746-.746-1.342-1.492-1.342h-3.73c-.447 0-.745.298-.745.746 0 2.983.596 5.967 1.94 8.652 1.938 4.177 5.37 7.459 9.397 9.398 2.685 1.343 5.669 1.94 8.652 1.94.448 0 .746-.3.746-.747v-3.58c0-.895-.596-1.492-1.342-1.492z"
				fill="var(--sl-channels-icon-color, #FFF)"
			></path>
		</svg>
	);
};
