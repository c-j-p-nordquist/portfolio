// Cloudflare names its data centres after the nearest airport. Codes missing here are
// shown as they are.
const COLOS = `
AMS Amsterdam|ARN Stockholm|GOT Gothenburg|CPH Copenhagen|OSL Oslo|HEL Helsinki|KEF Reykjavík|
RIX Riga|TLL Tallinn|VNO Vilnius|LHR London|MAN Manchester|EDI Edinburgh|DUB Dublin|CDG Paris|
MRS Marseille|LYS Lyon|BRU Brussels|LUX Luxembourg|FRA Frankfurt|MUC Munich|TXL Berlin|BER Berlin|
HAM Hamburg|DUS Düsseldorf|STR Stuttgart|ZRH Zurich|GVA Geneva|VIE Vienna|PRG Prague|WAW Warsaw|
BUD Budapest|OTP Bucharest|SOF Sofia|ATH Athens|SKG Thessaloniki|BEG Belgrade|ZAG Zagreb|
MAD Madrid|BCN Barcelona|LIS Lisbon|MXP Milan|FCO Rome|PMO Palermo|IST Istanbul|KBP Kyiv|
TLV Tel Aviv|DXB Dubai|DOH Doha|RUH Riyadh|JNB Johannesburg|CPT Cape Town|NBO Nairobi|LOS Lagos|
CAI Cairo|HKG Hong Kong|TPE Taipei|NRT Tokyo|HND Tokyo|KIX Osaka|ICN Seoul|SIN Singapore|
KUL Kuala Lumpur|BKK Bangkok|MNL Manila|CEB Cebu|CGK Jakarta|SGN Ho Chi Minh City|HAN Hanoi|
BOM Mumbai|DEL Delhi|BLR Bengaluru|MAA Chennai|HYD Hyderabad|CCU Kolkata|SYD Sydney|MEL Melbourne|
BNE Brisbane|PER Perth|AKL Auckland|EWR Newark|JFK New York|LGA New York|BOS Boston|
PHL Philadelphia|IAD Ashburn|ATL Atlanta|MIA Miami|TPA Tampa|ORD Chicago|DTW Detroit|
MSP Minneapolis|STL St. Louis|MCI Kansas City|DFW Dallas|IAH Houston|DEN Denver|PHX Phoenix|
SLC Salt Lake City|LAS Las Vegas|LAX Los Angeles|SAN San Diego|SJC San Jose|SFO San Francisco|
PDX Portland|SEA Seattle|YYZ Toronto|YUL Montréal|YVR Vancouver|YYC Calgary|MEX Mexico City|
QRO Querétaro|GRU São Paulo|GIG Rio de Janeiro|EZE Buenos Aires|SCL Santiago|BOG Bogotá|LIM Lima`;

const cities = new Map(
	COLOS.split('|').map((entry) => {
		const text = entry.trim();
		return [text.slice(0, 3), text.slice(4)];
	})
);

export const cityOf = (colo) => cities.get(colo) ?? colo;
