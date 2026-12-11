import { staticAssetURL } from '@kubio/utils';

const SiteLeasNoticeIcon = () => {
	return (
		<div className="kubio-siteleads-integration-button__logo__container">
			<img
				className="kubio-siteleads-integration-button__logo"
				src={ staticAssetURL(
					'admin-assets/siteleads-recommendation-logo.svg'
				) }
				alt={ 'logo' }
			/>
		</div>
	);
};
export { SiteLeasNoticeIcon };
