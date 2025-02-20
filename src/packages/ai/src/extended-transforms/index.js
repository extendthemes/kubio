import { galleryTransform } from './gallery';
import { pricingTransform } from './pricing';
import { iconsTransform } from './icons';

export default [ galleryTransform, pricingTransform, iconsTransform ].filter(
	Boolean
);
