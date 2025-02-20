import _ from 'lodash';

const only400WeightHeadings = {
	h1: {
		weight: 400,
	},
	h2: {
		weight: 400,
	},
	h3: {
		weight: 400,
	},
	h4: {
		weight: 400,
	},
	h5: {
		weight: 400,
	},
	h6: {
		weight: 400,
	},
};

const openSans = {
	family: 'Open Sans',
};

const merriweather = {
	family: 'Merriweather',
};

const dmSerifDisplay = {
	family: 'DM Serif Display',
};

const abrilFatface = {
	family: 'Abril Fatface',
};
const poppins = {
	family: 'Poppins',
};

const ibmPlexSansCondensed = {
	family: 'IBM Plex Sans Condensed',
};
const ibmPlexSans = {
	family: 'IBM Plex Sans',
};

const workSans = {
	family: 'Work Sans',
};

const owswald = {
	family: 'Oswald',
};

const sourceSansPro = {
	family: 'Source Sans Pro',
};
const yesevaOne = {
	family: 'Yeseva One',
};
const josefinSans = {
	family: 'Josefin Sans',
};

const dellaRespira = {
	family: 'Della Respira',
};

const dmSans = {
	family: 'DM Sans',
};
const typographyPresets = [
	//1
	_.merge(
		{},
		{
			h1: dmSerifDisplay,
			h2: dmSerifDisplay,
			h3: dmSerifDisplay,
			h4: dmSerifDisplay,
			h5: dmSerifDisplay,
			h6: dmSerifDisplay,
			p: dmSans,
			lead: dmSans,
			a: dmSans,
		},
		only400WeightHeadings
	),
	//2
	_.merge(
		{},
		{
			h1: abrilFatface,
			h2: abrilFatface,
			h3: abrilFatface,
			h4: abrilFatface,
			h5: abrilFatface,
			h6: abrilFatface,
			p: poppins,
			lead: poppins,
			a: poppins,
		},
		only400WeightHeadings
	),
	//3
	_.merge(
		{},
		{
			h1: ibmPlexSansCondensed,
			h2: ibmPlexSansCondensed,
			h3: ibmPlexSansCondensed,
			h4: ibmPlexSansCondensed,
			h5: ibmPlexSansCondensed,
			h6: ibmPlexSansCondensed,
			p: ibmPlexSans,
			lead: ibmPlexSans,
			a: ibmPlexSans,
		},
		{
			h1: {
				weight: 500,
			},
			h2: {
				weight: 600,
			},
			h3: {
				weight: 500,
			},
			h4: {
				weight: 600,
			},
			h5: {
				weight: 500,
			},
			h6: {
				weight: 500,
			},
		}
	),
	//4
	_.merge(
		{},
		{
			h1: workSans,
			h2: workSans,
			h3: workSans,
			h4: workSans,
			h5: workSans,
			h6: workSans,
			p: merriweather,
			lead: merriweather,
			a: merriweather,
		},
		{
			h1: {
				weight: 700,
			},
			h2: {
				weight: 700,
			},
			h3: {
				weight: 500,
			},
			h4: {
				weight: 700,
			},
			h5: {
				weight: 500,
			},
			h6: {
				weight: 500,
			},
		}
	),
	//5
	_.merge(
		{},
		{
			h1: owswald,
			h2: owswald,
			h3: owswald,
			h4: owswald,
			h5: owswald,
			h6: owswald,
			p: sourceSansPro,
			lead: sourceSansPro,
			a: sourceSansPro,
		},
		{
			h1: {
				weight: 700,
			},
			h2: {
				weight: 700,
			},
			h3: {
				weight: 500,
			},
			h4: {
				weight: 700,
			},
			h5: {
				weight: 500,
			},
			h6: {
				weight: 500,
			},
		}
	),
	//6
	_.merge(
		{},
		{
			h1: yesevaOne,
			h2: yesevaOne,
			h3: yesevaOne,
			h4: yesevaOne,
			h5: yesevaOne,
			h6: yesevaOne,
			p: josefinSans,
			lead: josefinSans,
			a: josefinSans,
		},
		only400WeightHeadings
	),
	//7
	_.merge(
		{},
		{
			h1: dellaRespira,
			h2: dellaRespira,
			h3: dellaRespira,
			h4: dellaRespira,
			h5: dellaRespira,
			h6: dellaRespira,
			p: openSans,
			lead: openSans,
			a: openSans,
		},
		only400WeightHeadings
	),
];

export { typographyPresets };
