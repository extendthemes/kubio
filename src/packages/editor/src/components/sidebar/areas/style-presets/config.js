import _ from 'lodash';
import { colorPalettes } from '@kubio/constants';

const openSans = {
	family: 'Open Sans',
};

const workSans = {
	family: 'Work Sans',
};

const roboto = {
	family: 'Roboto',
};

const playfair = {
	family: 'Playfair Display',
};

const inter = {
	family: 'Inter',
};

const offside = {
	family: 'Offside',
};
const lekton = {
	family: 'Lekton',
};
const arhitectureDaughter = {
	family: 'Architects Daughter',
};
const poppins = {
	family: 'Poppins',
};
const merriweather = {
	family: 'Merriweather',
};
const hlind = {
	family: 'Hlind',
};
const alice = {
	family: 'Alice',
};
const montserrat = {
	family: 'Montserrat',
};
const robotoMono = {
	family: 'Roboto Mono',
};
const faunaOne = {
	family: 'Fauna One',
};
const josefinSans = {
	family: 'Josefin Sans',
};
const ptSans = {
	family: 'PT Sans',
};
const pontanoSans = {
	family: 'Pontano Sans',
};
const sourceSansPro = {
	family: 'Source Sans Pro',
};
const mulish = {
	family: 'Mulish',
};
const prompt = {
	family: 'Prompt',
};

const laBelleAurore = {
	family: 'La Belle Aurore',
};

const dmSerifDisplay = {
	family: 'DM Serif Display',
};

const dmSans = {
	family: 'DM Sans',
};

const abrilFatface = {
	family: 'Abril Fatface',
};

const ibmPlexSansCondensed = {
	family: 'IBM Plex Sans Condensed',
};
const oswald = {
	family: 'Oswald',
};
const libreBaskerville = {
	family: 'Libre Baskerville',
};
const nunito = {
	family: 'Nunito',
};
const stintUltraExpanded = {
	family: 'Stint Ultra Expanded',
};
const yesevaOne = {
	family: 'Yeseva One',
};
const cinzel = {
	family: 'Cinzel',
};
const rubik = {
	family: 'Rubik',
};
const poiretOne = {
	family: 'Poiret One',
};
const dellaRespira = {
	family: 'Della Respira',
};
const expletusSans = {
	family: 'Expletus Sans',
};
const sacramento = {
	family: 'Sacramento',
};

const ibmPlexSans = {
	family: 'IBM Plex Sans',
};

const owswald = {
	family: 'Oswald',
};

const defaultHeadingWeights = {
	h1: {
		weight: 300,
	},
	h2: {
		weight: 600,
	},
	h3: {
		weight: 600,
	},
	h4: {
		weight: 600,
	},
	h5: {
		weight: 600,
	},
	h6: {
		weight: 600,
	},
};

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

const ibmPlexSansCondensedWeightHeadings = {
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
	p: {
		weight: 400,
	},
	lead: {
		weight: 400,
	},
	a: {
		weight: 400,
	},
};

const workSansWeightHeadings = {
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
	p: {
		weight: 300,
	},
	lead: {
		weight: 300,
	},
	a: {
		weight: 300,
	},
};

const oswaldWeightHeadings = {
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
	p: {
		weight: 400,
	},
	lead: {
		weight: 400,
	},
	a: {
		weight: 400,
	},
};

const libreBaskervilleWeightHeadings = {
	h1: {
		weight: 700,
	},
	h2: {
		weight: 700,
	},
	h3: {
		weight: 400,
	},
	h4: {
		weight: 700,
	},
	h5: {
		weight: 700,
	},
	h6: {
		weight: 700,
	},
	p: {
		weight: 400,
	},
	lead: {
		weight: 400,
	},
	a: {
		weight: 400,
	},
};
const nunitoWeightHeadings = {
	h1: {
		weight: 800,
	},
	h2: {
		weight: 600,
	},
	h3: {
		weight: 800,
	},
	h4: {
		weight: 800,
	},
	h5: {
		weight: 600,
	},
	h6: {
		weight: 600,
	},
	p: {
		weight: 400,
	},
	lead: {
		weight: 400,
	},
	a: {
		weight: 400,
	},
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

	_.merge(
		{},
		{
			h1: workSans,
			h2: workSans,
			h3: workSans,
			h4: workSans,
			h5: workSans,
			h6: workSans,
			p: roboto,
			lead: roboto,
			a: roboto,
		},
		only400WeightHeadings
	),
	_.merge(
		{},
		{
			h1: playfair,
			h2: playfair,
			h3: playfair,
			h4: inter,
			h5: playfair,
			h6: playfair,
			p: inter,
			lead: inter,
			a: inter,
		},
		defaultHeadingWeights
	),
	_.merge(
		{},
		{
			h1: offside,
			h2: offside,
			h3: offside,
			h4: offside,
			h5: offside,
			h6: offside,
			p: lekton,
			lead: lekton,
			a: lekton,
		},
		only400WeightHeadings
	),
	_.merge(
		{},
		{
			h1: arhitectureDaughter,
			h2: arhitectureDaughter,
			h3: arhitectureDaughter,
			h4: mulish,
			h5: arhitectureDaughter,
			h6: arhitectureDaughter,
			p: mulish,
			lead: mulish,
			a: mulish,
		},
		only400WeightHeadings
	),
	_.merge(
		{},
		{
			h1: openSans,
			h2: openSans,
			h3: openSans,
			h4: openSans,
			h5: openSans,
			h6: openSans,
			p: openSans,
			lead: openSans,
			a: openSans,
		},
		defaultHeadingWeights
	),
	_.merge(
		{},
		{
			h1: laBelleAurore,
			h2: laBelleAurore,
			h3: laBelleAurore,
			h4: prompt,
			h5: laBelleAurore,
			h6: prompt,
			p: prompt,
			lead: prompt,
			a: prompt,
		},
		only400WeightHeadings
	),
	_.merge(
		{},
		{
			h1: oswald,
			h2: oswald,
			h3: oswald,
			h4: oswald,
			h5: oswald,
			h6: oswald,
			p: sourceSansPro,
			lead: sourceSansPro,
			a: sourceSansPro,
		},
		oswaldWeightHeadings
	),
	_.merge(
		{},
		{
			h1: libreBaskerville,
			h2: libreBaskerville,
			h3: libreBaskerville,
			h4: libreBaskerville,
			h5: libreBaskerville,
			h6: libreBaskerville,
			p: libreBaskerville,
			lead: libreBaskerville,
			a: libreBaskerville,
		},
		libreBaskervilleWeightHeadings
	),
	_.merge(
		{},
		{
			h1: nunito,
			h2: nunito,
			h3: nunito,
			h4: nunito,
			h5: nunito,
			h6: nunito,
			p: ptSans,
			lead: ptSans,
			a: ptSans,
		},
		nunitoWeightHeadings
	),
	_.merge(
		{},
		{
			h1: stintUltraExpanded,
			h2: stintUltraExpanded,
			h3: stintUltraExpanded,
			h4: stintUltraExpanded,
			h5: stintUltraExpanded,
			h6: stintUltraExpanded,
			p: pontanoSans,
			lead: pontanoSans,
			a: pontanoSans,
		},
		only400WeightHeadings
	),

	_.merge(
		{},
		{
			h1: cinzel,
			h2: cinzel,
			h3: cinzel,
			h4: cinzel,
			h5: cinzel,
			h6: cinzel,
			p: faunaOne,
			lead: faunaOne,
			a: faunaOne,
		},
		only400WeightHeadings
	),
	_.merge(
		{},
		{
			h1: rubik,
			h2: rubik,
			h3: rubik,
			h4: rubik,
			h5: rubik,
			h6: rubik,
			p: robotoMono,
			lead: robotoMono,
			a: robotoMono,
		},
		only400WeightHeadings
	),
	_.merge(
		{},
		{
			h1: poiretOne,
			h2: poiretOne,
			h3: poiretOne,
			h4: poiretOne,
			h5: poiretOne,
			h6: poiretOne,
			p: montserrat,
			lead: montserrat,
			a: montserrat,
		},
		only400WeightHeadings
	),
	_.merge(
		{},
		{
			h1: expletusSans,
			h2: expletusSans,
			h3: expletusSans,
			h4: expletusSans,
			h5: expletusSans,
			h6: expletusSans,
			p: hlind,
			lead: hlind,
			a: hlind,
		},
		only400WeightHeadings
	),
	_.merge(
		{},
		{
			h1: sacramento,
			h2: sacramento,
			h3: sacramento,
			h4: sacramento,
			h5: sacramento,
			h6: sacramento,
			p: alice,
			lead: alice,
			a: alice,
		},
		only400WeightHeadings
	),
];

export { typographyPresets, colorPalettes };
