import { name as section } from './section/block.json';
import { name as row } from './row/block.json';
import { name as column } from './column/block.json';
import { name as header } from './header/block.json';
import { name as content } from './post-content/block.json';
import { name as hero } from './hero/block.json';
import { name as downArrow } from './hero/blocks/down-arrow/block.json';
import { name as multipleImages } from './multiple-images/blocks/multiple-images/block.json';
import { name as multipleImagesPicture } from './multiple-images/blocks/multiple-images-picture/block.json';
import { name as breadcrumb } from './breadcrumb/block.json';
import { name as subscribeForm } from './subscribe-form/block.json';
import { name as contactForm } from './contact-form/block.json';
import { name as shortcode } from './shortcode/block.json';
import { name as tab } from './tab/blocks/tab/block.json';
import { name as tabItem } from './tab/blocks/tab-item/block.json';
import { name as tabItems } from './tab/blocks/tab-items/block.json';
import { name as tabNavigation } from './tab/blocks/tab-navigation/block.json';
import { name as tabNavigationItem } from './tab/blocks/tab-navigation-item/block.json';
import { name as accordion } from './accordion/blocks/accordion/block.json';
import { name as accordionItem } from './accordion/blocks/accordion-item/block.json';
import { name as logo } from './logo/block.json';
// import { name as languageSelector } from './language-selector/block.json';
import { name as pageTitle } from './page-title/block.json';
import { name as footer } from './footer/block.json';
import { name as sidebar } from './sidebar/block.json';
import { name as image } from './image/block.json';
import { name as imageGallery } from './image-gallery/blocks/gallery/block.json';
import { name as imageGalleryItem } from './image-gallery/blocks/image/block.json';
import { name as link } from './link/block.json';
import { name as linkGroup } from './link-group/block.json';
import { name as button } from './button/block.json';
import { name as buttonGroup } from './button-group/block.json';
import { name as text } from './text/block.json';
import { name as searchForm } from './search-form/block.json';
import { name as homeButton } from './home-button/block.json';
import { name as heading } from './heading/block.json';
import { name as video } from './video/block.json';
import { name as counter } from './counter/block.json';
import { name as icon } from './icon/block.json';
import { name as iconList } from './icon-list/blocks/icon-list/block.json';
import { name as iconListItem } from './icon-list/blocks/icon-list-item/block.json';
import { name as menuItems } from './menu/menu-items/block.json';
import { name as dropdownMenu } from './menu/dropdown-menu/block.json';
import { name as accordionMenu } from './menu/accordion-menu/block.json';
import { name as menuOffscreen } from './menu/offscreen/block.json';
import { name as menuOffscreenContent } from './menu/offscreen-content/block.json';
import { name as map } from './map/block.json';

import { name as copyright } from './copyright/block.json';
import { name as flipBox } from './flip-box/block.json';
import { name as flipBoxContent } from './flip-box/blocks/flipbox-content/block.json';
import { name as flipBoxHover } from './flip-box/blocks/flipbox-hover/block.json';

import { NamesOfBlocks as NavigationNamesOfBlocks } from './navigation/blocks/index.js';

import { name as socialIcons } from './social-icons/block.json';
import { name as socialIcon } from './social-icons/blocks/social-icon/block.json';
import { name as pricing } from './pricing/block.json';
import { name as pricingTable } from './pricing-table/blocks/pricing-table/block.json';
import { name as pricingTableItem } from './pricing-table/blocks/pricing-table-item/block.json';

import { name as query } from './query/blocks/query/block.json';
import { name as loop } from './query/blocks/loop/block.json';
import { name as loopItem } from './query/blocks/loop-item/block.json';
import { name as queryPagination } from './query-pagination/block.json';
import { name as queryLayout } from './query-layout/block.json';

import { name as postExcerpt } from './post-excerpt/block.json';
import { name as postTags } from './post-tags/block.json';
import { name as postCategories } from './post-categories/block.json';
import { name as postMeta } from './post-meta/block.json';

import { name as DIVIDER } from './divider/block.json';
import { name as SPACER } from './spacer/block.json';

import { name as carousel } from './carousel/block.json';
import { name as carouselItem } from './carousel/blocks/carousel-item/block.json';
import { name as postTitle } from './post-title/block.json';
import { name as postFeaturedImage } from './post-featured-image/block.json';
import { name as readMoreButton } from './read-more-button/block.json';
import { name as postAuthorAvatar } from './post-author-avatar/block.json';
import { name as postAuthorName } from './post-author-name/block.json';
import { name as postAuthorBio } from './post-author-bio/block.json';


import { name as sliderName } from './slider/blocks/slider/block.json';

import { name as sliderContentName } from './slider/blocks/slider-content/block.json';
import { name as sliderItemName } from './slider/blocks/slider-item/block.json';
import { name as sliderArrowName } from './slider/blocks/slider-arrow/block.json';
import { name as sliderDotsName } from './slider/blocks/slider-dots/block.json';

const SliderBlockNames = {
	SLIDER: sliderName,
	SLIDER_CONTENT: sliderContentName,
	SLIDER_ITEM: sliderItemName,
	SLIDER_ARROW: sliderArrowName,
	SLIDER_DOTS: sliderDotsName,
};

const NamesOfBlocks = {
	DIVIDER,
	SPACER,
	SECTION: section,
	ROW: row,
	COLUMN: column,
	HEADER: header,
	CONTENT: content,
	HERO: hero,
	DOWN_ARROW: downArrow,
	MULTIPLE_IMAGES: multipleImages,
	MULTIPLE_IMAGES_PICTURE: multipleImagesPicture,
	BREADCRUMB: breadcrumb,
	SUBSCRIBE_FORM: subscribeForm,
	...NavigationNamesOfBlocks,
	FOOTER: footer,
	SIDEBAR: sidebar,
	IMAGE: image,
	IMAGE_GALLERY: imageGallery,
	IMAGE_GALLERY_ITEM: imageGalleryItem,
	LINK: link,
	LINK_GROUP: linkGroup,
	BUTTON: button,
	BUTTON_GROUP: buttonGroup,
	HEADING: heading,
	TEXT: text,
	SEARCH_FORM: searchForm,
	HOME_BUTTON: homeButton,
	CONTACT_FORM: contactForm,
	SHORTCODE: shortcode,
	COPYRIGHT: copyright,
	VIDEO: video,
	LOGO: logo,
	// LANGUAGE_SELECTOR: languageSelector,
	COUNTER: counter,
	ICON: icon,
	ICON_LIST: iconList,
	ICON_LIST_ITEM: iconListItem,
	MAP: map,
	PAGE_TITLE: pageTitle,
	//accordion blocks
	ACCORDION: accordion,
	ACCORDION_ITEM: accordionItem,
	// tab blocks
	TAB: tab,
	TAB_ITEM: tabItem,
	TAB_ITEMS: tabItems,
	TAB_NAVIGATION: tabNavigation,
	TAB_NAVIGATION_ITEM: tabNavigationItem,
	// menu blocks
	MENU_ITEMS: menuItems,
	DROPDOWN_MENU: dropdownMenu,
	ACCORDION_MENU: accordionMenu,
	MENU_OFFSCREEN: menuOffscreen,
	MENU_OFFSCREEN_CONTENT: menuOffscreenContent,
	FLIP_BOX: flipBox,
	FLIP_BOX_CONTENT: flipBoxContent,
	FLIP_BOX_HOVER: flipBoxHover,
	SOCIAL_ICONS: socialIcons,
	SOCIAL_ICON: socialIcon,
	PRICING: pricing,
	PRICING_TABLE: pricingTable,
	PRICING_TABLE_ITEM: pricingTableItem,
	LOOP: loop,
	LOOP_ITEM: loopItem,
	QUERY: query,
	QUERY_PAGINATION: queryPagination,
	QUERY_LAYOUT: queryLayout,
	POST_TITLE: postTitle,
	POST_EXCERPT: postExcerpt,
	POST_TAGS: postTags,
	POST_CATEGORIES: postCategories,
	POST_META: postMeta,
	...SliderBlockNames,
	CAROUSEL: carousel,
	CAROUSEL_ITEM: carouselItem,
	POST_FEATURED_IMAGE: postFeaturedImage,
	POST_READ_MORE: readMoreButton,
	POST_AUTHOR_AVATAR: postAuthorAvatar,
	POST_AUTHOR_NAME: postAuthorName,
	POST_AUTHOR_BIO: postAuthorBio,
};

export default NamesOfBlocks;
