import { getContentLanguages } from '../../../languages';
import { getBackendData } from '@kubio/utils';
import _ from 'lodash';

const industriesOptions = [];
let industriesFlattenOptions = [];

const getLanguageToUse = () => {
	const languagesValues = _.map(
		getContentLanguages(),
		( label, value ) => value
	);
	const adminLanguage = getBackendData( 'adminLanguage' );
	const adminLanguageInList = languagesValues.find( ( languageId ) => {
		return languageId === adminLanguage;
	} );
	return adminLanguageInList ? adminLanguage : 'en_US';
};
let industryRequestPromise = null;
const getIndustriesOptions = async () => {
	if ( industryRequestPromise ) {
		await industryRequestPromise;
	}
	if ( ! _.isEmpty( industriesOptions ) ) {
		return {
			industriesOptions,
			industriesFlattenOptions,
		};
	}
	let promiseResolve = null;
	industryRequestPromise = new Promise( ( resolve ) => {
		promiseResolve = resolve;
	} );
	let industries = [];
	let categories = [];
	try {
		const language = getLanguageToUse();
		const industriesResponse = await fetch(
			`https://business-types-search.espressowp.com/embedding/getAll/?locale=${ language }`
		);
		const data = await industriesResponse.json();
		industries = data?.items || [];
		categories = data?.categories || [];

		industries = _.uniqBy( industries, ( item ) => item.label );
		industries = industries.map( ( industry ) => {
			return {
				...industry,
				categoryLowerCase: industry.category.toLowerCase(),
			};
		} );
	} catch ( e ) {
		// eslint-disable-next-line no-console
		console.error( e );
	}
	const groupedByCategoryIndustries = _.groupBy(
		industries,
		'categoryLowerCase'
	);

	const sortedCategories = _.orderBy(
		categories,
		[ 'index', 'label' ],
		[ 'asc', 'asc' ]
	);
	sortedCategories.forEach( ( item ) => {
		const { label: category } = item;
		const items = groupedByCategoryIndustries[ category.toLowerCase() ];
		if ( ! items ) {
			return;
		}
		const subItems = items.map( ( { label } ) => {
			return {
				label,
				value: label,
			};
		} );
		const sortedSubItems = _.sortBy( subItems, 'label' );
		industriesOptions.push( {
			label: category,
			items: sortedSubItems,
		} );
	} );
	industriesFlattenOptions = getIndustriesFlattenOptions( industriesOptions );

	promiseResolve();
	return {
		industriesOptions,
		industriesFlattenOptions,
	};
};

const getIndustriesFlattenOptions = ( options ) => {
	let flattenOptions = [];
	options.forEach( ( option ) => {
		const categoryLabel = option.label;
		let subItems = option.items || [];

		subItems = subItems.map( ( item ) => {
			return {
				...item,
				category: categoryLabel,
			};
		} );
		flattenOptions.push( {
			label: categoryLabel,
			value: categoryLabel,
			category: categoryLabel,
			isCategoryLabel: true,
		} );

		flattenOptions = flattenOptions.concat( subItems );
	} );

	return flattenOptions;
};
const dropdownHeight = 300;
export { getIndustriesOptions, dropdownHeight };
