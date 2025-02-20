import * as section from './section';
import * as row from './row';
import * as column from './column';
import * as header from './header';
import * as video from './video';
import * as hero from './hero';
import * as downarrow from './hero/blocks/down-arrow';

import * as logo from './logo';
import * as languageSelector from './language-selector';
import * as pageTitle from './page-title';
import { NavigationBlocks } from './navigation';
import * as footer from './footer';
import * as sidebar from './sidebar';
import * as image from './image';
import * as imageGallery from './image-gallery/blocks/gallery';
import * as imageGalleryItem from './image-gallery/blocks/image';
import * as link from './link';
import * as linkGroup from './link-group';
import * as button from './button';
import * as buttonGroup from './button-group';
import * as heading from './heading';
import * as text from './text';
import * as searchForm from './search-form';
import * as homeButton from './home-button';
import * as icon from './icon';
import * as divider from './divider';
import * as copyright from './copyright';
import * as contactForm from './contact-form';
import * as socialIcons from './social-icons';
import * as socialIcon from './social-icons/blocks/social-icon';
import * as shortcode from './shortcode';
import * as widgetArea from './widgets-area';
import { tabs } from './tab';
import { accordion } from './accordion';
import { iconList } from './icon-list';
import * as map from './map';
import { menus } from './menu';
import { queryBlocks } from './query';
import * as queryPagination from './query-pagination';
import * as queryLayout from './query-layout';
import * as paginationButton from './pagination-nav-button';
import * as paginationNumbers from './pagination-numbers';
import * as readMoreButton from './read-more-button';
import * as postTitle from './post-title';
import * as postExcerpt from './post-excerpt';
import * as postFeaturedImage from './post-featured-image';
import * as postContent from './post-content';
import * as postTags from './post-tags';
import * as postCategories from './post-categories';
import * as postMeta from './post-meta';
import * as postComments from './post-comments';
import * as postCommentsForm from './post-comments-form';
import * as spacer from './spacer';
import * as postAuthorAvatar from './post-author-avatar';
import * as postAuthorName from './post-author-name';
import * as postAuthorBio from './post-author-bio';

let proBlocksMap = {};
let proBlocksMapFromFree = {
	map,
	...tabs,
	...accordion,
};

import { proBlocksPlaceHolders } from './blocks-pro-placeholders';
// eslint-disable-next-line no-const-assign
if ( window.isKubioBlockEditor ) {
	proBlocksMap = proBlocksPlaceHolders;
}

let blocksMap = {
	section,
	row,
	column,
	header,
	footer,
	sidebar,
	...NavigationBlocks,
	hero,
	downarrow,
	widgetArea,
	image,
	imageGallery,
	imageGalleryItem,
	link,
	linkGroup,
	button,
	buttonGroup,
	copyright,
	socialIcons,
	socialIcon,
	heading,
	text,
	searchForm,
	homeButton,
	contactForm,
	shortcode,
	icon,
	divider,
	video,
	logo,
	//	languageSelector,
	pageTitle,
	...iconList,
	...menus,
	...queryBlocks,
	queryPagination,
	queryLayout,
	paginationButton,
	paginationNumbers,
	readMoreButton,
	postContent,
	postTitle,
	postExcerpt,
	postFeaturedImage,
	postTags,
	postCategories,
	postMeta,
	postComments,
	postCommentsForm,
	spacer,
	//helloWorld
	postAuthorAvatar,
	postAuthorName,
	postAuthorBio,
};

blocksMap = {
	...blocksMap,
	...proBlocksMapFromFree,
	...proBlocksMap,
};

export { blocksMap };
