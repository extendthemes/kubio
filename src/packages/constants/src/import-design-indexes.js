const BusinessFirstIndex = 1;
const BusinessSecondIndex = 2;
const BusinessThirdIndex = 3;

const BlogFirstIndex = 11;
const BlogSecondIndex = 12;
const BlogThirdIndex = 13;

const PortfolioFirstIndex = 21;
const PortfolioSecondIndex = 22;
const PortfolioThirdIndex = 23;

const businessIndexes = [
	BusinessFirstIndex,
	BusinessSecondIndex,
	BusinessThirdIndex,
];
const businessConfig = {
	indexes: businessIndexes,
	isPrimary: false,
	primaryIndex: BusinessFirstIndex,
};

const blogIndexes = [ BlogFirstIndex, BlogSecondIndex, BlogThirdIndex ];
const blogConfig = {
	indexes: blogIndexes,
	isPrimary: false,
	primaryIndex: BlogFirstIndex,
};

const portfolioIndexes = [
	PortfolioFirstIndex,
	PortfolioSecondIndex,
	PortfolioThirdIndex,
];
const portfolioConfig = {
	indexes: portfolioIndexes,
	isPrimary: false,
	primaryIndex: PortfolioFirstIndex,
};
const importDesignIndexesConfig = {
	[ BusinessFirstIndex ]: {
		...businessConfig,
		isPrimary: true,
	},
	[ BusinessSecondIndex ]: {
		...businessConfig,
	},
	[ BusinessThirdIndex ]: {
		...businessConfig,
	},
	[ BlogFirstIndex ]: {
		...blogConfig,
		isPrimary: true,
	},
	[ BlogSecondIndex ]: {
		...blogConfig,
	},
	[ BlogThirdIndex ]: {
		...blogConfig,
	},

	[ PortfolioFirstIndex ]: {
		...portfolioConfig,
		isPrimary: true,
	},
	[ PortfolioSecondIndex ]: {
		...portfolioConfig,
	},
	[ PortfolioThirdIndex ]: {
		...portfolioConfig,
	},
};
export { importDesignIndexesConfig };
