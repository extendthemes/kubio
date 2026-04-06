import { addFilter, applyFilters } from '@wordpress/hooks';
import { withPexelsMediaPicker } from './pexels-media-picker';
import { withPexelsGalleryPicker } from './pexels-gallery-picker';

const onAddAiGeneratedSitesFilters = () => {
	addFilter(
		'kubio.frontPageRevertEnabled',
		'guestAiGeneratedSitesEditor',
		() => {
			return false;
		},
		9999
	);
	addFilter(
		'kubio.guestAiGeneration.userPreferencesAutoContinue',
		'guestAiGeneratedSitesEditor',
		() => {
			return true;
		},
		9999
	);

	addFilter(
		'kubio.ai.contentFromAiStructureId',
		'guestAiGeneratedSitesEditor',
		() => {
			return true;
		},
		9999
	);

	addFilter(
		'kubio.backWizardOnboard.shouldReplacePlaceholderTextOnInsert',
		'guestAiGeneratedSitesEditor',
		() => {
			return false;
		},
		9999
	);

	addFilter(
		'kubio.control.media-picker',
		'guestAiGeneratedSitesEditor',
		withPexelsMediaPicker,
		9999
	);
	addFilter(
		'editor.MediaUpload',
		'guestAiGeneratedSitesEditor',
		withPexelsGalleryPicker,
		9999
	);
};

export { onAddAiGeneratedSitesFilters };
