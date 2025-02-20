import _ from 'lodash';

const fontAwesomeSquare = {
	facebook: 'font-awesome/facebook-square',
	twitter: 'font-awesome/square-x-twitter',
	youtube: 'font-awesome/youtube-square',
	instagram: 'font-awesome/instagram',
	tiktok: 'font-awesome/tiktok',
	pinterest: 'font-awesome/pinterest-square',
	whatsapp: 'font-awesome/whatsapp',
	linkedin: 'font-awesome/linkedin-square',
};

const fontAwesomeNonSquare = {
	facebook: 'font-awesome/facebook',
	twitter: 'font-awesome/twitter-x',
	youtube: 'font-awesome/youtube-play',
	instagram: 'font-awesome/instagram',
	tiktok: 'font-awesome/tiktok',
	pinterest: 'font-awesome/pinterest',
	whatsapp: 'font-awesome/whatsapp',
	linkedin: 'font-awesome/linkedin',
};

const ioniconsFilled = {
	facebook: 'ionicons/social-facebook',
	twitter: 'ionicons/social-twitter',
	youtube: 'ionicons/social-youtube',
	instagram: 'ionicons/social-instagram',
	// tiktok: '',
	pinterest: 'ionicons/social-pinterest',
	whatsapp: 'ionicons/social-whatsapp',
	linkedin: 'ionicons/social-linkedin',
};

const ionIconsOutlined = {
	facebook: 'ionicons/social-facebook-outline',
	twitter: 'ionicons/social-twitter-outline',
	youtube: 'ionicons/social-youtube-outline',
	instagram: 'ionicons/social-instagram-outline',
	// tiktok: '',
	pinterest: 'ionicons/social-pinterest-outline',
	whatsapp: 'ionicons/social-whatsapp-outline',
	linkedin: 'ionicons/social-linkedin-outline',
};

const icon8 = {
	facebook: 'icons8-line-awesome/facebook',
	twitter: 'icons8-line-awesome/twitter',
	youtube: 'icons8-line-awesome/youtube-play',
	instagram: 'icons8-line-awesome/instagram',
	//tiktok: '',
	pinterest: 'icons8-line-awesome/pinterest',
	whatsapp: 'icons8-line-awesome/whatsapp',
	linkedin: 'icons8-line-awesome/linkedin',
};

const socicon = {
	facebook: 'socicon/facebook',
	twitter: 'socicon/twitter',
	youtube: 'socicon/youtube',
	instagram: 'socicon/instagram',
	//tiktok: '',
	pinterest: 'socicon/pinterest',
	whatsapp: 'socicon/whatsapp',
	linkedin: 'socicon/linkedin',
};

const foundation = {
	facebook: 'foundation-icons/social-facebook',
	twitter: 'foundation-icons/social-twitter',
	youtube: 'foundation-icons/social-youtube',
	instagram: 'foundation-icons/social-instagram',
	//tiktok: '',
	pinterest: 'foundation-icons/social-pinterest',
	// whatsapp: '',
	linkedin: 'foundation-icons/social-linkedin',
};

const simpleLineIcons = {
	facebook: 'simple-line-icons/social-facebook',
	twitter: 'simple-line-icons/social-twitter',
	youtube: 'simple-line-icons/social-youtube',
	//instagram: '',
	//tiktok: '',
	//pinterest: '',
	// whatsapp: '',
	// linkedin: '',
};

const typicons = {
	facebook: 'typicons/social-facebook',
	twitter: 'typicons/social-twitter',
	youtube: 'typicons/social-youtube',
	instagram: 'typicons/social-instagram',
	//tiktok: '',
	pinterest: 'typicons/social-pinterest',
	// whatsapp: '',
	linkedin: 'typicons/social-linkedin',
};

const iconsByPackage = {
	'font-awesome': [
		{
			type: 'square',
			items: fontAwesomeSquare,
		},
		{
			type: 'noneSquare',
			items: fontAwesomeNonSquare,
		},
	],
	ionicons: [
		{
			type: 'filled',
			items: ioniconsFilled,
		},
		{
			type: 'outlined',
			items: ionIconsOutlined,
		},
	],
	'icons8-line-awesome': [
		{
			type: 'normal',
			items: icon8,
		},
	],
	socicon: [
		{
			type: 'normal',
			items: socicon,
		},
	],
	'foundation-icons': [
		{
			type: 'normal',
			items: foundation,
		},
	],
	'simple-line-icons': [
		{
			type: 'normal',
			items: simpleLineIcons,
		},
	],
	typicons: [
		{
			type: 'normal',
			items: typicons,
		},
	],
};

const iconGroupByIconName = ( () => {
	const finalIcons = {};
	_.each( iconsByPackage, ( icons, packageName ) => {
		icons.forEach( ( { items } ) => {
			_.each( items, ( iconName, iconType ) => {
				_.set( finalIcons, iconName, items );
			} );
		} );
	} );

	return finalIcons;
} )();
const defaultIconsByType = fontAwesomeSquare;

export { defaultIconsByType, iconsByPackage, iconGroupByIconName };
