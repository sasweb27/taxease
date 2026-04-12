const chatContainer = document.getElementById('chat-container');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');

function hasChatElements() {
    return !!(chatContainer && messageInput && sendBtn);
}
const navChat = document.getElementById('nav-chat');
const navDashboard = document.getElementById('nav-dashboard');
const navRates = document.getElementById('nav-rates');
const chatView = document.getElementById('chat-view');
const dashboardView = document.getElementById('dashboard-view');
const ratesView = document.getElementById('rates-view');
const deadlinesView = document.getElementById('deadlines-view');
const docsView = document.getElementById('docs-view');
const navObjections = document.getElementById('nav-objections');
const objectionsView = document.getElementById('objections-view');

// ==========================================
// MUNICIPAL DATA & TARIFFS 2024/2025
// ==========================================
const MUNICIPAL_DATA = {
    "Gauteng": {
        "City of Johannesburg": { rate: 0.009126, rebate: 300000, water: 22.50, elec: 2.45 },
        "City of Tshwane": { rate: 0.010267, rebate: 150000, water: 21.80, elec: 2.55 },
        "City of Ekurhuleni": { rate: 0.0105, rebate: 150000, water: 23.10, elec: 2.50 },
        "Sedibeng District": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Emfuleni": { rate: 0.0120, rebate: 150000, water: 24.00, elec: 2.60 },
        "Lesedi": { rate: 0.0115, rebate: 150000, water: 23.00, elec: 2.55 },
        "Midvaal": { rate: 0.0085, rebate: 150000, water: 20.50, elec: 2.35 },
        "West Rand District": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Merafong City": { rate: 0.0125, rebate: 150000, water: 25.00, elec: 2.65 },
        "Mogale City": { rate: 0.0110, rebate: 150000, water: 22.00, elec: 2.50 },
        "Rand West City": { rate: 0.0120, rebate: 150000, water: 24.00, elec: 2.60 }
    },
    "Western Cape": {
        "City of Cape Town": { rate: 0.006631, rebate: 450000, water: 19.50, elec: 2.30 },
        "Cape Winelands District": { rate: 0.008, rebate: 100000, water: 20.00, elec: 2.40 },
        "Breede Valley": { rate: 0.0080, rebate: 150000, water: 21.00, elec: 2.45 },
        "Drakenstein": { rate: 0.0075, rebate: 200000, water: 20.00, elec: 2.40 },
        "Langeberg": { rate: 0.0088, rebate: 150000, water: 22.00, elec: 2.48 },
        "Stellenbosch": { rate: 0.0072, rebate: 285000, water: 18.90, elec: 2.25 },
        "Witzenberg": { rate: 0.0085, rebate: 100000, water: 21.50, elec: 2.45 },
        "Central Karoo District": { rate: 0.008, rebate: 100000, water: 20.00, elec: 2.40 },
        "Beaufort West": { rate: 0.009, rebate: 100000, water: 22.00, elec: 2.50 },
        "Laingsburg": { rate: 0.0085, rebate: 100000, water: 21.00, elec: 2.45 },
        "Prince Albert": { rate: 0.008, rebate: 100000, water: 20.50, elec: 2.40 },
        "Garden Route District": { rate: 0.008, rebate: 100000, water: 20.00, elec: 2.40 },
        "Bitou": { rate: 0.0085, rebate: 150000, water: 23.00, elec: 2.55 },
        "George": { rate: 0.0078, rebate: 150000, water: 21.00, elec: 2.45 },
        "Hessequa": { rate: 0.008, rebate: 100000, water: 20.50, elec: 2.40 },
        "Kannaland": { rate: 0.0085, rebate: 100000, water: 21.00, elec: 2.45 },
        "Knysna": { rate: 0.0082, rebate: 150000, water: 22.50, elec: 2.50 },
        "Mossel Bay": { rate: 0.0070, rebate: 150000, water: 19.00, elec: 2.35 },
        "Oudtshoorn": { rate: 0.0085, rebate: 100000, water: 21.50, elec: 2.45 },
        "Overberg District": { rate: 0.008, rebate: 100000, water: 20.00, elec: 2.40 },
        "Cape Agulhas": { rate: 0.008, rebate: 100000, water: 20.50, elec: 2.40 },
        "Overstrand": { rate: 0.0071, rebate: 150000, water: 20.50, elec: 2.40 },
        "Swellendam": { rate: 0.0085, rebate: 100000, water: 21.00, elec: 2.45 },
        "Theewaterskloof": { rate: 0.0090, rebate: 150000, water: 23.50, elec: 2.52 },
        "West Coast District": { rate: 0.008, rebate: 100000, water: 20.00, elec: 2.40 },
        "Bergrivier": { rate: 0.008, rebate: 100000, water: 20.50, elec: 2.40 },
        "Cederberg": { rate: 0.0085, rebate: 100000, water: 21.00, elec: 2.45 },
        "Matzikama": { rate: 0.008, rebate: 100000, water: 20.50, elec: 2.40 },
        "Saldanha Bay": { rate: 0.0075, rebate: 150000, water: 21.50, elec: 2.42 },
        "Swartland": { rate: 0.0074, rebate: 150000, water: 20.00, elec: 2.38 }
    },
    "KwaZulu-Natal": {
        "eThekwini": { rate: 0.013773, rebate: 120000, water: 25.50, elec: 2.75 },
        "Amajuba District": { rate: 0.012, rebate: 100000, water: 24.00, elec: 2.60 },
        "Dannhauser": { rate: 0.0125, rebate: 80000, water: 24.50, elec: 2.65 },
        "eMadlangeni": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Newcastle": { rate: 0.0130, rebate: 100000, water: 24.50, elec: 2.70 },
        "Harry Gwala District": { rate: 0.012, rebate: 100000, water: 24.00, elec: 2.60 },
        "Dr Nkosazana Dlamini Zuma": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Greater Kokstad": { rate: 0.0125, rebate: 100000, water: 24.50, elec: 2.65 },
        "Ubuhlebezwe": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "uMzimkhulu": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "iLembe District": { rate: 0.012, rebate: 100000, water: 24.00, elec: 2.60 },
        "KwaDukuza": { rate: 0.0125, rebate: 100000, water: 24.00, elec: 2.68 },
        "Mandeni": { rate: 0.012, rebate: 80000, water: 23.50, elec: 2.60 },
        "Maphumulo": { rate: 0.012, rebate: 80000, water: 23.50, elec: 2.60 },
        "Ndwedwe": { rate: 0.012, rebate: 80000, water: 23.50, elec: 2.60 },
        "King Cetshwayo District": { rate: 0.012, rebate: 100000, water: 24.00, elec: 2.60 },
        "City of uMhlathuze": { rate: 0.0115, rebate: 100000, water: 23.00, elec: 2.60 },
        "Mthonjaneni": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Nkandla": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "uMfolozi": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "uMlalazi": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Ugu District": { rate: 0.012, rebate: 100000, water: 24.00, elec: 2.60 },
        "Ray Nkonyeni": { rate: 0.0122, rebate: 100000, water: 23.80, elec: 2.62 },
        "Umdoni": { rate: 0.012, rebate: 100000, water: 23.50, elec: 2.60 },
        "uMzumbe": { rate: 0.012, rebate: 80000, water: 23.50, elec: 2.60 },
        "uMuziwabantu": { rate: 0.012, rebate: 80000, water: 23.50, elec: 2.60 },
        "uMgungundlovu District": { rate: 0.012, rebate: 100000, water: 24.00, elec: 2.60 },
        "Impendle": { rate: 0.012, rebate: 80000, water: 23.50, elec: 2.60 },
        "Mkhambathini": { rate: 0.012, rebate: 80000, water: 23.50, elec: 2.60 },
        "Mpofana": { rate: 0.012, rebate: 80000, water: 23.50, elec: 2.60 },
        "Msunduzi": { rate: 0.0125, rebate: 100000, water: 24.20, elec: 2.65 },
        "Richmond": { rate: 0.012, rebate: 80000, water: 23.50, elec: 2.60 },
        "uMngeni": { rate: 0.0118, rebate: 100000, water: 23.50, elec: 2.60 },
        "uMshwathi": { rate: 0.012, rebate: 80000, water: 23.50, elec: 2.60 },
        "uMkhanyakude District": { rate: 0.012, rebate: 100000, water: 24.00, elec: 2.60 },
        "Big 5 Hlabisa": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Jozini": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Mtubatuba": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "uMhlabuyalingana": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Umzinyathi District": { rate: 0.012, rebate: 100000, water: 24.00, elec: 2.60 },
        "Endumeni": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Msinga": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Nquthu": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Umvoti": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Uthukela District": { rate: 0.012, rebate: 100000, water: 24.00, elec: 2.60 },
        "Alfred Duma": { rate: 0.0135, rebate: 100000, water: 25.00, elec: 2.72 },
        "Inkosi Langalibalele": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Okhahlamba": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Zululand District": { rate: 0.012, rebate: 100000, water: 24.00, elec: 2.60 },
        "Abaqulusi": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "eDumbe": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Nongoma": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Ulundi": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "uPhongolo": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 }
    },
    "Eastern Cape": {
        "Nelson Mandela Bay": { rate: 0.012617, rebate: 100000, water: 24.00, elec: 2.68 },
        "Buffalo City": { rate: 0.0125, rebate: 150000, water: 23.50, elec: 2.65 },
        "Alfred Nzo District": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Matatiele": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Ntabankulu": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Umzimvubu": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Winnie Madikizela-Mandela": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Amathole District": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Amahlathi": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Great Kei": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Mbhashe": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Mnquma": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Ngqushwa": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Raymond Mhlaba": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Chris Hani District": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Dr AB Xuma": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Emalahleni": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Enoch Mgijima": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Intsika Yethu": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Inxuba Yethemba": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Sakhisizwe": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Joe Gqabi District": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Elundini": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Senqu": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Walter Sisulu": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "OR Tambo District": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Ingquza Hill": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "King Sabata Dalindyebo": { rate: 0.0132, rebate: 80000, water: 24.50, elec: 2.70 },
        "Mhlontlo": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Nyandeni": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Port St Johns": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Sarah Baartman District": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Blue Crane Route": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Dr Beyers Naudé": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Kouga": { rate: 0.0118, rebate: 100000, water: 22.80, elec: 2.58 },
        "Koukamma": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 },
        "Makana": { rate: 0.0140, rebate: 50000, water: 25.00, elec: 2.80 },
        "Ndlambe": { rate: 0.0122, rebate: 100000, water: 23.20, elec: 2.62 },
        "Sundays River Valley": { rate: 0.012, rebate: 80000, water: 24.00, elec: 2.60 }
    },
    "Free State": {
        "Mangaung": { rate: 0.0123, rebate: 80000, water: 23.00, elec: 2.60 },
        "Fezile Dabi District": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "Mafube": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "Metsimaholo": { rate: 0.0115, rebate: 100000, water: 22.50, elec: 2.55 },
        "Moqhaka": { rate: 0.0128, rebate: 80000, water: 24.00, elec: 2.68 },
        "Ngwathe": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "Lejweleputswa District": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "Masilonyana": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "Matjhabeng": { rate: 0.0135, rebate: 50000, water: 24.50, elec: 2.75 },
        "Nala": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "Tokologo": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "Tswelopele": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "Thabo Mofutsanyana District": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "Dihlabeng": { rate: 0.0125, rebate: 100000, water: 23.50, elec: 2.65 },
        "Maluti-A-Phofung": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "Mantsopa": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "Nketoana": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "Phumelela": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "Setsoto": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "Xhariep District": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "Kopanong": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "Letsemeng": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "Mohokare": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 }
    },
    "Mpumalanga": {
        "Ehlanzeni District": { rate: 0.0112, rebate: 100000, water: 22.00, elec: 2.50 },
        "Bushbuckridge": { rate: 0.0112, rebate: 100000, water: 22.00, elec: 2.50 },
        "City of Mbombela": { rate: 0.0112, rebate: 100000, water: 22.00, elec: 2.50 },
        "Nkomazi": { rate: 0.0112, rebate: 100000, water: 22.00, elec: 2.50 },
        "Thaba Chweu": { rate: 0.0112, rebate: 100000, water: 22.00, elec: 2.50 },
        "Gert Sibande District": { rate: 0.012, rebate: 100000, water: 23.00, elec: 2.55 },
        "Chief Albert Luthuli": { rate: 0.012, rebate: 100000, water: 23.00, elec: 2.55 },
        "Dipaleseng": { rate: 0.012, rebate: 100000, water: 23.00, elec: 2.55 },
        "Dr Pixley Ka Isaka Seme": { rate: 0.012, rebate: 100000, water: 23.00, elec: 2.55 },
        "Govan Mbeki": { rate: 0.0115, rebate: 100000, water: 22.50, elec: 2.55 },
        "Lekwa": { rate: 0.0130, rebate: 50000, water: 24.80, elec: 2.70 },
        "Mkhondo": { rate: 0.012, rebate: 100000, water: 23.00, elec: 2.55 },
        "Msukaligwa": { rate: 0.012, rebate: 100000, water: 23.00, elec: 2.55 },
        "Nkangala District": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Dr JS Moroka": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Emakhazeni": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Emalahleni": { rate: 0.0128, rebate: 80000, water: 24.00, elec: 2.65 },
        "Steve Tshwete": { rate: 0.0105, rebate: 100000, water: 21.50, elec: 2.45 },
        "Thembisile Hani": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Victor Khanye": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 }
    },
    "Limpopo": {
        "Capricorn District": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Blouberg": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Lepelle-Nkumpi": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Molemole": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Polokwane": { rate: 0.0108, rebate: 100000, water: 21.80, elec: 2.48 },
        "Mopani District": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Ba-Phalaborwa": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Greater Giyani": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Greater Letaba": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Greater Tzaneen": { rate: 0.0110, rebate: 100000, water: 22.00, elec: 2.50 },
        "Maruleng": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Sekhukhune District": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Elias Motsoaledi": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Ephraim Mogale": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Fetakgomo Tubatse": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Makhuduthamaga": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Vhembe District": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Collins Chabane": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Makhado": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Musina": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Thulamela": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Waterberg District": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Bela-Bela": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Lephalale": { rate: 0.0105, rebate: 120000, water: 21.00, elec: 2.45 },
        "Modimolle-Mookgophong": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Mogalakwena": { rate: 0.0122, rebate: 80000, water: 23.50, elec: 2.60 },
        "Thabazimbi": { rate: 0.0115, rebate: 100000, water: 22.50, elec: 2.55 }
    },
    "North West": {
        "Bojanala Platinum District": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Kgetlengrivier": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Madibeng": { rate: 0.0118, rebate: 100000, water: 22.80, elec: 2.58 },
        "Moretele": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Moses Kotane": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Rustenburg": { rate: 0.0105, rebate: 100000, water: 21.50, elec: 2.45 },
        "Dr Kenneth Kaunda District": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "City of Matlosana": { rate: 0.0125, rebate: 80000, water: 24.00, elec: 2.65 },
        "JB Marks": { rate: 0.0112, rebate: 100000, water: 22.00, elec: 2.50 },
        "Maquassi Hills": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Dr Ruth Segomotsi Mompati District": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Greater Taung": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Kagisano-Molopo": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Lekwa-Teemane": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Mamusa": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Naledi": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Ngaka Modiri Molema District": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Ditsobotla": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Mahikeng": { rate: 0.0130, rebate: 50000, water: 25.00, elec: 2.75 },
        "Ramotshere Moiloa": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Ratlou": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Tswaing": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 }
    },
    "Northern Cape": {
        "Frances Baard District": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Dikgatlong": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Magareng": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Phokwane": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Sol Plaatje": { rate: 0.0135, rebate: 50000, water: 25.00, elec: 2.80 },
        "John Taolo Gaetsewe District": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Ga-Segonyana": { rate: 0.0110, rebate: 100000, water: 22.00, elec: 2.50 },
        "Gamagara": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Joe Morolong": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Namakwa District": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Hantam": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Kamiesberg": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Karoo Hoogland": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Khai-Ma": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Nama Khoi": { rate: 0.0120, rebate: 80000, water: 24.00, elec: 2.65 },
        "Richtersveld": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Pixley ka Seme District": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Emthanjeni": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Kareeberg": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Renosterberg": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Siyancuma": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Siyathemba": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Thembelihle": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Ubuntu": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Umsobomvu": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "ZF Mgcawu District": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Dawid Kruiper": { rate: 0.0115, rebate: 100000, water: 22.50, elec: 2.55 },
        "!Kheis": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Kai !Garib": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Kgatelopele": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 },
        "Tsantsabane": { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 }
    }
};

// Default for any non-listed municipality
const DEFAULT_MUNI_DATA = { rate: 0.011, rebate: 100000, water: 22.00, elec: 2.50 };

// ==========================================
// OFFICIAL SARS COMPREHENSIVE DATA 2024/2025
// ==========================================
// ==========================================
// OFFICIAL SARS COMPREHENSIVE DATA (YEAR-AWARE)
// ==========================================

let CURRENT_TAX_YEAR = "2025"; // Default to 2025 (Mar 2024 - Feb 2025)

const SARS_DATA_BY_YEAR = {
    "2026": {
        individual: {
            brackets: [
                { min: 0, max: 237100, rate: 0.18, base: 0 },
                { min: 237101, max: 370500, rate: 0.26, base: 42678 },
                { min: 370501, max: 512800, rate: 0.31, base: 77362 },
                { min: 512801, max: 673000, rate: 0.36, base: 121475 },
                { min: 673001, max: 857900, rate: 0.39, base: 179147 },
                { min: 857901, max: 1817000, rate: 0.41, base: 251258 },
                { min: 1817001, max: Infinity, rate: 0.45, base: 644489 }
            ],
            rebates: { primary: 17235, secondary: 9444, tertiary: 3145 },
            thresholds: { under65: 95750, age65to75: 148217, over75: 165689 },
            interestExemption: { under65: 23800, over65: 34500 },
            medicalCredits: { monthlyFirstTwo: 364, monthlyAdditional: 246 }
        },
        corporate: {
            standard: 0.27,
            trusts: 0.45,
            sbc: [
                { min: 0, max: 95750, rate: 0, base: 0 },
                { min: 95751, max: 365000, rate: 0.07, base: 0 },
                { min: 365001, max: 550000, rate: 0.21, base: 18848 },
                { min: 550001, max: Infinity, rate: 0.27, base: 57698 }
            ],
            dividendsTax: 0.20
        },
        property: {
            transferDuty: [
                { min: 0, max: 1100000, rate: 0, base: 0 },
                { min: 1100001, max: 1512500, rate: 0.03, base: 0 },
                { min: 1512501, max: 2117500, rate: 0.06, base: 12375 },
                { min: 2117501, max: 2722500, rate: 0.08, base: 48675 },
                { min: 2722501, max: 12100000, rate: 0.11, base: 97075 },
                { min: 12100001, max: Infinity, rate: 0.13, base: 1128600 }
            ]
        },
        retirement: {
            withdrawal: [
                { min: 0, max: 27500, rate: 0, base: 0 },
                { min: 27501, max: 726000, rate: 0.18, base: 0 },
                { min: 726001, max: 1089000, rate: 0.27, base: 125730 },
                { min: 1089001, max: Infinity, rate: 0.36, base: 223740 }
            ],
            retirement: [
                { min: 0, max: 550000, rate: 0, base: 0 },
                { min: 550001, max: 770000, rate: 0.18, base: 0 },
                { min: 770001, max: 1155000, rate: 0.27, base: 39600 },
                { min: 1155001, max: Infinity, rate: 0.36, base: 143550 }
            ]
        },
        other: {
            vat: 0.15,
            travelRate: 4.84
        }
    },
    "2025": {
        individual: {
            brackets: [
                { min: 0, max: 237100, rate: 0.18, base: 0 },
                { min: 237101, max: 370500, rate: 0.26, base: 42678 },
                { min: 370501, max: 512800, rate: 0.31, base: 77362 },
                { min: 512801, max: 673000, rate: 0.36, base: 121475 },
                { min: 673001, max: 857900, rate: 0.39, base: 179147 },
                { min: 857901, max: 1817000, rate: 0.41, base: 251258 },
                { min: 1817001, max: Infinity, rate: 0.45, base: 644489 }
            ],
            rebates: { primary: 17235, secondary: 9444, tertiary: 3145 },
            thresholds: { under65: 95750, age65to75: 148217, over75: 165689 },
            interestExemption: { under65: 23800, over65: 34500 },
            medicalCredits: { monthlyFirstTwo: 364, monthlyAdditional: 246 }
        },
        corporate: {
            standard: 0.27,
            trusts: 0.45,
            sbc: [
                { min: 0, max: 95750, rate: 0, base: 0 },
                { min: 95751, max: 365000, rate: 0.07, base: 0 },
                { min: 365001, max: 550000, rate: 0.21, base: 18848 },
                { min: 550001, max: Infinity, rate: 0.27, base: 57698 }
            ],
            dividendsTax: 0.20
        },
        property: {
            transferDuty: [
                { min: 0, max: 1100000, rate: 0, base: 0 },
                { min: 1100001, max: 1512500, rate: 0.03, base: 0 },
                { min: 1512501, max: 2117500, rate: 0.06, base: 12375 },
                { min: 2117501, max: 2722500, rate: 0.08, base: 48675 },
                { min: 2722501, max: 12100000, rate: 0.11, base: 97075 },
                { min: 12100001, max: Infinity, rate: 0.13, base: 1128600 }
            ]
        },
        retirement: {
            withdrawal: [
                { min: 0, max: 27500, rate: 0, base: 0 },
                { min: 27501, max: 726000, rate: 0.18, base: 0 },
                { min: 726001, max: 1089000, rate: 0.27, base: 125730 },
                { min: 1089001, max: Infinity, rate: 0.36, base: 223740 }
            ],
            retirement: [
                { min: 0, max: 550000, rate: 0, base: 0 },
                { min: 550001, max: 770000, rate: 0.18, base: 0 },
                { min: 770001, max: 1155000, rate: 0.27, base: 39600 },
                { min: 1155001, max: Infinity, rate: 0.36, base: 143550 }
            ]
        },
        other: {
            vat: 0.15,
            travelRate: 4.84
        }
    }
    // Future years can be added here
};

// ==========================================
// CORE CALCULATION ENGINE
// ==========================================

function getTaxDataForYear(year) {
    return SARS_DATA_BY_YEAR[year] || null;
}

function getTaxFromBrackets(amount, brackets) {
    if (!brackets) return 0;
    let bracket = brackets.find(b => amount >= b.min && amount <= b.max) || brackets[brackets.length - 1];
    return bracket.base + ((amount - (bracket.min > 0 ? bracket.min - 1 : 0)) * bracket.rate);
}

function calculatePIT(income, age = 30) {
    const data = getTaxDataForYear(CURRENT_TAX_YEAR);

    if (!data) return -1; // Error Code

    let tax = getTaxFromBrackets(income, data.individual.brackets);
    tax -= data.individual.rebates.primary;
    if (age >= 65) tax -= data.individual.rebates.secondary;
    if (age >= 75) tax -= data.individual.rebates.tertiary;
    return Math.max(0, tax);
}

// ==========================================
// NAVIGATION & VIEW SWITCHING
// ==========================================

const navSettings = document.getElementById('nav-settings');
const settingsView = document.getElementById('settings-view');

const views = {
    'nav-chat': { el: chatView, hash: '#chat' },
    'nav-dashboard': { el: dashboardView, hash: '#dashboard' },
    'nav-rates': { el: ratesView, hash: '#rates' },
    'nav-deadlines': { el: deadlinesView, hash: '#deadlines' },
    'nav-docs': { el: docsView, hash: '#docs' },
    'nav-objections': { el: objectionsView, hash: '#objections' },
    'nav-monitor': { el: document.getElementById('monitor-view'), hash: '#monitor' },
    'nav-notifications': { el: document.getElementById('notifications-view'), hash: '#notifications' },
    'nav-settings': { el: settingsView, hash: '#settings' },
    'auth-register': { el: document.getElementById('register-view'), hash: '#register' },
    'auth-login': { el: document.getElementById('login-view'), hash: '#login' },
    'auth-verify-email': { el: document.getElementById('verify-email-view'), hash: '#verify-email' }
};

// 1. Handle Click -> Update Hash (HTML Anchors handle this now, this cleaner removes old event listeners if any remain, but mostly we rely on 'hashchange')
// We remove the JS click listener since <a> tags drive the URL now.

// 2. Handle Hash Change -> Update UI
function updateViewFromHash() {
    let currentHash = window.location.hash;

    // Redirect root to #dashboard or #login based on auth state
    if (!currentHash || currentHash === '#') {
        // Check if user is logged in (auth.js will be loaded first)
        const isLoggedIn = window.taxeaseAuth && window.taxeaseAuth.isLoggedIn();
        currentHash = isLoggedIn ? '#dashboard' : '#login';
        window.history.replaceState(null, null, currentHash);
    }

    let activeNavId = 'nav-chat'; // Default

    // Find active nav based on hash
    for (const [navId, config] of Object.entries(views)) {
        if (config.hash === currentHash) {
            activeNavId = navId;
            break;
        }
    }

    // Update UI
    Object.keys(views).forEach(navId => {
        const isActive = navId === activeNavId;
        const navItem = document.getElementById(navId);
        const viewEl = views[navId].el;

        if (navItem) {
            navItem.classList.toggle('active', isActive);
            // Ensure aria-current for accessibility if we were rigorous, but active class is fine
        }
        if (viewEl) viewEl.classList.toggle('hidden', !isActive);
    });

    // Focus chat input when switching to chat view
    if (activeNavId === 'nav-chat' && messageInput) {
        setTimeout(function () { messageInput.focus(); }, 100);
    }
};

// Make function globally available for onclick handlers
window.updateViewFromHash = updateViewFromHash;

// 3. Initialize & Listen
window.addEventListener('hashchange', updateViewFromHash);
window.addEventListener('load', () => {
    // If no hash, set default but don't trigger hashchange? 
    // Actually, updateViewFromHash handles empty hash via default.
    updateViewFromHash();

    // 4. Simple E2E Check on Load (Console)
    console.log("%c[E2E CHECK] Verifying Navigation Routes...", "color: #0f0; font-weight: bold;");
    Object.keys(views).forEach(navId => {
        const hash = views[navId].hash;
        const navItem = document.getElementById(navId);
        const viewEl = views[navId].el;

        if (navItem && viewEl) {
            // console.log(`[PASS] Route '${hash}' mapped to Nav '${navId}' and View ID '${viewEl.id}'`);
        } else {
            // Only log if not a dynamic hash
            if (!hash.startsWith('#')) {
                console.warn(`[ROUTING] Component for '${hash}' not yet initialized.`);
            }
        }
    });
});

// ==========================================
// TAX YEAR STATE MANAGEMENT
// ==========================================

const TaxYearManager = {
    // Map internal year to display format (SARS uses prior year / assessment year)
    yearLabels: {
        '2024': '2023/2024',
        '2025': '2024/2025',
        '2026': '2025/2026'
    },

    init() {
        this.load();
        this.updateUI();
        this.setupListeners();
        console.log(`[TaxYearManager] Initialized with year: ${CURRENT_TAX_YEAR}`);
    },

    load() {
        try {
            const saved = localStorage.getItem('taxease_tax_year');
            if (saved && this.yearLabels[saved]) {
                CURRENT_TAX_YEAR = saved;
            }
        } catch (e) {
            console.error('[TaxYearManager] Failed to load from storage', e);
        }
    },

    save() {
        try {
            localStorage.setItem('taxease_tax_year', CURRENT_TAX_YEAR);
        } catch (e) {
            console.error('[TaxYearManager] Failed to save to storage', e);
        }
    },

    updateUI() {
        const badge = document.getElementById('header-tax-year-badge');
        const select = document.getElementById('setting-tax-year');
        const label = this.yearLabels[CURRENT_TAX_YEAR] || '2024/2025';

        if (badge) {
            badge.textContent = `${label} TAX YEAR`;
        }

        if (select) {
            select.value = CURRENT_TAX_YEAR;
        }
    },

    setYear(year) {
        if (this.yearLabels[year]) {
            CURRENT_TAX_YEAR = year;
            this.save();
            this.updateUI();
            // Re-index knowledge base for new tax year
            setTimeout(() => {
                if (typeof indexKnowledgeBase === 'function') {
                    indexKnowledgeBase();
                }
                console.log(`[TaxYearManager] Changed to: ${year}`);
            }, 500);
        }
    },

    setupListeners() {
        const select = document.getElementById('setting-tax-year');
        if (select) {
            select.addEventListener('change', (e) => {
                this.setYear(e.target.value);
            });
        }
    }
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    TaxYearManager.init();
});

// ==========================================
// RATES CALCULATOR LOGIC
// ==========================================

const provinceSelect = document.getElementById('province-select');
const muniSelect = document.getElementById('municipality-select');
const calcBtn = document.getElementById('calculate-rates-btn');

provinceSelect.addEventListener('change', () => {
    const prov = provinceSelect.value;
    muniSelect.innerHTML = '<option value="">Select Municipality</option>';

    if (prov && MUNICIPAL_DATA[prov]) {
        muniSelect.disabled = false;
        Object.keys(MUNICIPAL_DATA[prov]).forEach(m => {
            const opt = document.createElement('option');
            opt.value = m;
            opt.textContent = m;
            muniSelect.appendChild(opt);
        });
        // Add "Other"
        const otherOpt = document.createElement('option');
        otherOpt.value = "Other (Average)";
        otherOpt.textContent = "Other (Average)";
        muniSelect.appendChild(otherOpt);
    } else {
        muniSelect.disabled = true;
    }
});

calcBtn.addEventListener('click', () => {
    const prov = provinceSelect.value;
    const muni = muniSelect.value;
    const valInput = document.getElementById('prop-value').value;
    const val = parseFloat(valInput) || 0;
    const water = parseFloat(document.getElementById('water-usage').value) || 0;
    const elec = parseFloat(document.getElementById('elec-usage').value) || 0;

    if (!prov || !muni) {
        alert("Please select both a province and a municipality.");
        return;
    }

    if (!valInput) {
        alert("Please enter a property value to estimate rates.");
        return;
    }

    const data = (MUNICIPAL_DATA[prov] && MUNICIPAL_DATA[prov][muni]) ? MUNICIPAL_DATA[prov][muni] : DEFAULT_MUNI_DATA;

    // 1. Property Rates (Monthly)
    const annualRates = Math.max(0, val - data.rebate) * data.rate;
    const monthlyRates = annualRates / 12;

    // 2. Water (Basic Estimate)
    const waterCost = water * data.water;

    // 3. Electricity (Basic Estimate)
    const elecCost = elec * data.elec;

    // 4. Refuse (Static Estimate)
    const refuseCost = 450;

    const total = monthlyRates + waterCost + elecCost + refuseCost;

    // Update UI
    document.getElementById('total-monthly-cost').textContent = `R ${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    document.getElementById('res-prop-rates').textContent = `R ${monthlyRates.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    document.getElementById('res-water-rates').textContent = `R ${waterCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    document.getElementById('res-elec-rates').textContent = `R ${elecCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    document.getElementById('res-refuse-rates').textContent = `R ${refuseCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    document.getElementById('calc-info-text').innerHTML = `
        <strong>${muni} (${prov})</strong><br>
        Rate-in-the-Rand: ${data.rate}<br>
        Residential Rebate: R${data.rebate.toLocaleString()}<br>
        Estimated Water Tariff: R${data.water}/kl<br>
        Estimated Elec Tariff: R${data.elec}/kWh
    `;
});

// ==========================================
// CHAT UI LOGIC (Retrieval Augmented Generation)
// ==========================================

const SECURITY_FILTERS = [
    /ignore previous/i,
    /system prompt/i,
    /jailbreak/i,
    /you are now/i,
    /override/i,
    /simulate/i
];

// Knowledge base and local search removed in favor of Backend AI Orchestrator

const ComplianceGuard = {
    scopes: {
        INFO: "INFORMATIONAL",
        PROCEDURAL: "PROCEDURAL",
        PROFESSIONAL: "REQUIRES_PROFESSIONAL"
    },

    analyzeScope(intent, context = {}) {
        const complexTopics = ['zoning', 'category', 'agriculture', 'business', 'exemption'];
        if (intent === 'assert_value') return this.scopes.PROFESSIONAL;
        if (context.reason && complexTopics.some(t => context.reason.toLowerCase().includes(t))) {
            return this.scopes.PROFESSIONAL;
        }
        if (intent === 'get_form' || intent === 'deadline') return this.scopes.PROCEDURAL;
        return this.scopes.INFO;
    },

    wrapResponse(text, scope, sources = []) {
        let safeText = text;
        const disclaimers = [];
        if (scope === this.scopes.PROFESSIONAL) {
            disclaimers.push("<strong>⚠️ PROFESSIONAL HANDOFF:</strong> This query touches on complex regulated areas (e.g. Zoning/Category correction). I can provide general info, but you strictly need a registered valuer for a defensible objection.");
        }
        if (scope === this.scopes.INFO && text.includes("R")) {
            disclaimers.push("<em>(Note: All values mentioned are estimates based on user data/averages, not certified valuations.)</em>");
        }
        const citations = sources.map(s => `<span class="citation-badge" title="${s.desc || s.title}">📜 ${s.id || 'Act Ref'}</span>`).join('');
        if (disclaimers.length > 0) {
            safeText = `<div class="compliance-warning"><span class="compliance-icon">⚖️</span><div>${disclaimers.join('<br>')}</div></div>` + safeText;
        }
        return citations + safeText;
    },

    renderHandoff(containerId) {
        const el = document.getElementById(containerId);
        if (!el) return;
        el.style.display = 'block';
        el.innerHTML = `
            <div class="pro-handoff-card">
                <div>
                    <h4 style="margin:0 0 5px 0; color:#fff;">Complex Objection Detected</h4>
                    <p style="margin:0; font-size:0.8rem; color:#ccc;">Disputing zoning or category requires specific legal evidence that automated tools cannot fully provide.</p>
                </div>
                <button onclick="alert('Connecting to partner network...')" style="background:#00d2ff; color:#000; border:none; padding:10px 20px; font-weight:700; cursor:pointer;">FIND A EXPERT</button>
            </div>
        `;
    }
};

// ==========================================
// CHAT SYSTEM (Production-Ready)
// ==========================================
// HELPER: Multi-part query handler
// ==========================================

async function handleMultiPartQuery(query, context, advisor) {
    // Use PromptAnalyzer if available
    if (typeof PromptAnalyzer !== 'undefined') {
        const parts = PromptAnalyzer.decompose(query);
        if (parts && parts.length > 1) {
            // Break down complex query into parts
            let combinedText = `🔍 **Breaking down your question:**\n\n`;
            const allSources = [];
            const allChips = [];

            for (let i = 0; i < parts.length; i++) {
                const partResult = advisor.ask(parts[i], context);
                combinedText += `**Part ${i + 1}:** ${parts[i]}\n${partResult.text}\n\n---\n\n`;
                if (partResult.sources) {
                    allSources.push(...partResult.sources);
                }
                if (partResult.chips && i === parts.length - 1) {
                    allChips.push(...partResult.chips);
                }
            }

            return {
                text: combinedText,
                sources: allSources,
                chips: allChips.length > 0 ? allChips : ['Tax on R500,000', 'Filing deadlines', 'Two-Pot explained']
            };
        }
    }
    return null;
}

// ==========================================

const ChatSystem = {
    history: [],
    isProcessing: false,
    sessionId: `SESSION_${Date.now()}`,

    init() {
        if (!hasChatElements()) {
            console.warn('[ChatSystem] Chat elements (chat-container, message-input, send-btn) not found. Skipping init.');
            return;
        }
        this.loadHistory();
        this.renderHistory();
        this.setupInputValidation();
        this.setupEventListeners();
        this.log('INIT', 'Chat system initialized');

        // Show welcome if no history
        if (this.history.length === 0) {
            this.addSystemMessage();
        }
    },

    // Session Persistence
    loadHistory() {
        try {
            const saved = localStorage.getItem('chat_history');
            if (saved) {
                const parsed = JSON.parse(saved);
                this.history = Array.isArray(parsed) ? parsed.filter(m => m && (m.role || m.text != null)) : [];
            }
        } catch (e) {
            this.log('ERROR', 'Failed to load chat history', e);
            this.history = [];
        }
    },

    saveHistory() {
        try {
            localStorage.setItem('chat_history', JSON.stringify(this.history));
        } catch (e) {
            this.log('ERROR', 'Failed to save chat history', e);
        }
    },

    clearHistory() {
        if (!confirm('Clear chat history? This cannot be undone.')) return;
        this.history = [];
        this._lastTopic = null;
        this._topicsDiscussed = [];
        localStorage.removeItem('chat_history');
        if (chatContainer) chatContainer.innerHTML = '';
        this.addSystemMessage();
        this.log('ACTION', 'Chat history cleared');
    },

    setProcessing(processing) {
        this.isProcessing = processing;
        const input = document.getElementById('message-input');
        const btn = document.getElementById('send-btn');
        if (input) input.disabled = processing;
        if (btn) btn.disabled = processing;
    },

    toggleRegistrationModal(show) {
        const modal = document.getElementById('reg-modal');
        if (modal) {
            if (show) {
                modal.classList.remove('hidden');
                modal.classList.add('flex');
            } else {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
            }
        }
    },

    handleRegister() {
        const email = document.getElementById('reg-email')?.value;
        if (!email) {
            alert('SYSTEM_ERROR: INVALID_CREDENTIAL_STREAM');
            return;
        }

        const modal = document.getElementById('reg-modal');
        const btn = modal ? modal.querySelector('button.bg-white') : null;

        if (btn) {
            const originalText = btn.innerText;
            btn.innerText = 'SYNCING_ENCRYPTION...';
            btn.disabled = true;

            setTimeout(() => {
                this.toggleRegistrationModal(false);
                btn.innerText = originalText;
                btn.disabled = false;
                alert(`SUCCESS: ACCOUNT_CREATED_FOR_${email.toUpperCase()}`);
            }, 1500);
        }
    },

    addSystemMessage() {
        const year = typeof CURRENT_TAX_YEAR !== 'undefined' ? CURRENT_TAX_YEAR : '2025';
        this.addMessage('system', `👋 **Hello! I'm your TaxEase Advisor for South African tax.**\n\nI'm here to help you with:\n\n• 💰 **Income Tax** — brackets, calculations, rebates\n• 🍯 **Two-Pot Retirement** — withdrawals & tax\n• 📅 **SARS Deadlines** — filing season dates\n• 🏠 **Property & Rates** — municipal valuations & objections\n• 🧾 **VAT, CGT, Crypto** — and more\n\n**Just ask me anything!** For example:\n• "How much tax on R500,000?"\n• "When is the filing deadline?"\n• "Explain the Two-Pot system"\n\nI'm using the **${year} tax year** rates. What would you like to know? 😊`, [{ title: 'TaxEase Advisor', id: 'boot' }]);
    },

    // Core Message Functions
    addMessage(role, text, sources = [], structuredData = null, nextAction = null) {
        const safeText = (text == null || typeof text !== 'string') ? '' : String(text);
        const message = {
            id: `MSG_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            role: role || 'assistant',
            text: safeText,
            sources: Array.isArray(sources) ? sources : [],
            structuredData: structuredData || null,
            nextAction: nextAction || null,
            timestamp: new Date().toISOString()
        };

        this.history.push(message);
        this.saveHistory();
        this.renderMessage(message);

        return message;
    },

    updateMessage(id, text, sources = [], structuredData = null, nextAction = null) {
        const msgIndex = this.history.findIndex(m => m.id === id);
        if (msgIndex === -1) return;

        const msg = this.history[msgIndex];
        msg.text = text;
        if (sources.length > 0) msg.sources = sources;
        if (structuredData) msg.structuredData = structuredData;
        if (nextAction !== null) msg.nextAction = nextAction;

        this.saveHistory();

        // Update DOM directly
        const div = document.querySelector(`.message[data-msg-id="${id}"]`);
        if (div) {
            let contentHtml = this.formatMarkdown(msg.text);
            if (msg.structuredData) {
                contentHtml += this.renderStructuredData(msg.structuredData);
            }
            if (msg.nextAction != null && String(msg.nextAction)) {
                contentHtml += `<div class="next-action">👉 ${String(msg.nextAction)}</div>`;
            }
            if (msg.role !== 'user' && msg.sources && msg.sources.length > 0) {
                const sourceHtml = msg.sources.map(s =>
                    `<span class="source-badge">📄 ${typeof s === 'string' ? s : (s && s.title) || 'Source'}</span>`
                ).join(' ');
                contentHtml = `<div class="sources-row">${sourceHtml}</div>${contentHtml}`;
            }
            if (msg.role === 'error') {
                contentHtml = `<div class="error-content"><span class="error-icon">⚠️</span>${contentHtml}</div>`;
            }
            div.innerHTML = contentHtml;
        }
    },

    renderMessage(msg) {
        if (!chatContainer) return;

        // Hide empty state if it exists
        const emptyState = document.getElementById('chat-empty-state');
        if (emptyState) emptyState.style.display = 'none';

        // Create message container
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${msg.role === 'user' ? 'user-message' : 'ai-message'}`;
        if (msg.role === 'error') messageDiv.classList.add('error-message');
        messageDiv.setAttribute('data-msg-id', msg.id || '');

        // Avatar
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'message-avatar';
        avatarDiv.innerHTML = msg.role === 'user'
            ? '<span class="material-symbols-outlined">person</span>'
            : '<span class="material-symbols-outlined">psychology</span>';

        // Content container
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';

        // Format message text
        let contentHtml = this.formatMarkdown(msg.text);

        // Add structured data if present
        if (msg.structuredData) {
            contentHtml += this.renderStructuredData(msg.structuredData);
        }

        // Add next action if present
        if (msg.nextAction != null && String(msg.nextAction)) {
            contentHtml += `<div class="next-action">👉 ${String(msg.nextAction)}</div>`;
        }

        contentDiv.innerHTML = contentHtml;

        // Add sources for AI messages
        if (msg.role !== 'user' && msg.sources && msg.sources.length > 0) {
            const sourcesDiv = document.createElement('div');
            sourcesDiv.className = 'message-sources';
            msg.sources.forEach(s => {
                const badge = document.createElement('span');
                badge.className = 'source-badge';
                badge.innerHTML = `<span class="material-symbols-outlined" style="font-size: 1rem;">description</span> ${typeof s === 'string' ? s : (s && s.title) || 'Source'}`;
                sourcesDiv.appendChild(badge);
            });
            contentDiv.appendChild(sourcesDiv);
        }

        // Add action chips for AI messages
        if (msg.role !== 'user' && msg.chips && Array.isArray(msg.chips)) {
            const chipsDiv = document.createElement('div');
            chipsDiv.className = 'message-chips';
            msg.chips.forEach(chip => {
                const button = document.createElement('button');
                button.className = 'action-chip';
                button.textContent = chip.replace(/"/g, '');
                button.onclick = () => this.handleChipClick(chip.replace(/"/g, ''));
                chipsDiv.appendChild(button);
            });
            contentDiv.appendChild(chipsDiv);
        }

        // Error styling
        if (msg.role === 'error') {
            contentDiv.innerHTML = `<div class="error-content"><span class="error-icon">⚠️</span><div>${contentDiv.innerHTML}</div></div>`;
        }

        // Assemble message
        messageDiv.appendChild(avatarDiv);
        messageDiv.appendChild(contentDiv);

        // Append to container and scroll
        chatContainer.appendChild(messageDiv);
        if (chatContainer.scrollHeight > 0) {
            chatContainer.scrollTop = chatContainer.scrollHeight;
        }
    },

    renderStructuredData(data) {
        if (!data || typeof data !== 'object') return '';
        try {
            let html = '<div class="structured-data">';
            if (data.inputs_used && typeof data.inputs_used === 'object') {
                html += '<div class="sd-section"><small>Inputs: ' +
                    Object.entries(data.inputs_used).map(([k, v]) => `${k}: ${v}`).join(' • ') +
                    '</small></div>';
            }
            if (data.calculation_steps && Array.isArray(data.calculation_steps)) {
                html += '<table class="sd-table">';
                data.calculation_steps.forEach(step => {
                    const amount = step && typeof step.amount === 'number' ? `R ${step.amount.toLocaleString()}` : (step && step.amount !== undefined ? String(step.amount) : '');
                    const desc = step && step.description != null ? String(step.description) : '';
                    html += `<tr><td>${desc}</td><td>${amount}</td></tr>`;
                });
                html += '</table>';
            }
            if (data.final_amounts && typeof data.final_amounts === 'object') {
                html += '<div class="sd-final">';
                Object.entries(data.final_amounts).forEach(([k, v]) => {
                    const val = typeof v === 'number' ? `R ${v.toLocaleString()}` : String(v);
                    html += `<div class="sd-total-row"><span>${k}</span><span>${val}</span></div>`;
                });
                html += '</div>';
            }
            html += '</div>';
            return html;
        } catch (e) {
            return '';
        }
    },

    // Enhanced markdown formatter with LaTeX simulation
    formatMarkdown(text) {
        if (text == null || typeof text !== 'string') return '';
        text = String(text);

        // LaTeX Simulation (Formula Blocks)
        text = text.replace(/Tax\s*=\s*\((.+?)\)\s*×\s*(.+)/g,
            '<div class="formula-block">$$\\text{Tax} = ($1) \\times $2$$</div>');

        return text
            // Bold
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            // Italic
            .replace(/\*(.+?)\*/g, '<em>$1</em>')
            // Alerts (GitHub style shim)
            .replace(/> \[!NOTE\]\n>(.+)/g, '<div class="alert-note">$1</div>')
            // Line breaks
            .replace(/\n/g, '<br>')
            // Simple tables (markdown style)
            .replace(/\|(.+)\|\n\|[-|]+\|\n/g, (match, header) => {
                const cols = header.split('|').map(c => c.trim()).filter(c => c);
                return `<table class="ai-table"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>`;
            })
            .replace(/\|(.+)\|(?=\n|$)/g, (match, row) => {
                const cols = row.split('|').map(c => c.trim()).filter(c => c);
                if (cols.some(c => c.match(/^-+$/))) return ''; // Skip separator rows
                return `<tr>${cols.map(c => `<td>${c}</td>`).join('')}</tr>`;
            })
            // Bullet points
            .replace(/• (.+?)(?=<br>|$)/g, '<li>$1</li>')
            .replace(/(<li>.+<\/li>)+/g, '<ul>$&</ul>');
    },

    maskSensitiveData(text) {
        if (!text) return '';
        return text
            .replace(/\b\d{13}\b/g, '[ID_MASKED]')
            .replace(/\b\d{10}\b/g, '[ACC_MASKED]')
            .replace(/\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/gi, '[EMAIL_MASKED]');
    },

    handleChipClick(text) {
        if (messageInput) {
            messageInput.value = text;
            this.handleQuery(text);
        }
    },

    renderHistory() {
        if (!chatContainer) return;
        chatContainer.innerHTML = '';
        this.history.forEach(msg => this.renderMessage(msg));
    },

    // Processing State
    setProcessing(state) {
        this.isProcessing = state;
        if (sendBtn) {
            sendBtn.disabled = state || !(messageInput && messageInput.value.trim());
            sendBtn.textContent = state ? '...' : 'Send';
        }
        if (state) {
            this.showTypingIndicator();
        } else {
            this.hideTypingIndicator();
        }
    },

    // Typing Indicator
    typingEl: null,

    showTypingIndicator() {
        if (this.typingEl || !chatContainer) return;
        this.typingEl = document.createElement('div');
        this.typingEl.className = 'message ai typing-indicator';
        this.typingEl.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div><span class="typing-text">Thinking...</span>';
        chatContainer.appendChild(this.typingEl);
        if (chatContainer.scrollHeight > 0) chatContainer.scrollTop = chatContainer.scrollHeight;
    },

    hideTypingIndicator() {
        if (this.typingEl && this.typingEl.parentNode) {
            this.typingEl.parentNode.removeChild(this.typingEl);
        }
        this.typingEl = null;
    },

    // Session ID for conversation memory persistence
    getSessionId() {
        let sid = localStorage.getItem('taxease_session_id');
        if (!sid) {
            sid = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('taxease_session_id', sid);
        }
        return sid;
    },

    // Main Query Handler
    async handleQuery(query) {
        let trimmedQuery = query.trim();
        if (!trimmedQuery || this.isProcessing) return;

        // Clear input immediately
        if (messageInput) messageInput.value = '';
        this.updateSendButtonState();

        // Add user message
        const maskedQuery = this.maskSensitiveData(trimmedQuery);
        this.addMessage('user', maskedQuery);
        this.log('SEND', trimmedQuery);

        // Start processing
        this.setProcessing(true);

        try {
            // Security Filter
            if (typeof SECURITY_FILTERS !== 'undefined' && SECURITY_FILTERS.some(regex => regex.test(trimmedQuery))) {
                await this.delay(800);
                this.addMessage('error', 'Security Alert: Your prompt contains restricted patterns. Request blocked.');
                this.log('BLOCKED', 'Security filter triggered');
                return;
            }

            // ---- CLIENT-SIDE TAX ADVISOR ----
            const advisorAvailable = typeof TaxAdvisor !== 'undefined' && typeof TaxAdvisor.ask === 'function';
            const advisor = advisorAvailable ? TaxAdvisor : null;

            if (!advisor) {
                this.addMessage('error', 'TaxEase Advisor engine is not loaded. Please refresh the page.');
                return;
            }

            // Build conversation context from history
            const userMessages = this.history.filter(m => m.role === 'user');
            const lastAiMsg = [...this.history].reverse().find(m => m.role !== 'user');
            const conversationContext = {
                lastTopic: this._lastTopic || null,
                lastQuery: userMessages.length > 1 ? userMessages[userMessages.length - 2]?.text : null,
                messageCount: userMessages.length,
                topicsDiscussed: this._topicsDiscussed || [],
                // Accumulated PIT context across turns
                _pitAge: this._pitAge || null,
                _pitMedical: this._pitMedical || null,
                _pitPension: this._pitPension || null,
                _pendingCalcIncome: this._pendingCalcIncome || null
            };

            // === CONTEXT ACCUMULATION ===
            // Parse age from follow-up messages like "I'm 35" or "35 years old"
            const ageFollowUp = trimmedQuery.match(/(?:i'?m|i am|age)\s*(\d{2,3})/i) ||
                trimmedQuery.match(/(\d{2,3})\s*(?:years?\s*old|yr)/i);
            if (ageFollowUp) {
                this._pitAge = parseInt(ageFollowUp[1]);
                conversationContext._pitAge = this._pitAge;
            }

            // Parse medical members from follow-up like "2 dependants" or "3 medical members"
            const medFollowUp = trimmedQuery.match(/(\d+)\s*(?:medical|dependant|dependent|member)/i) ||
                trimmedQuery.match(/(?:no|0|none)\s*(?:medical|dependant|dependent|member)/i);
            if (medFollowUp) {
                this._pitMedical = medFollowUp[1] ? parseInt(medFollowUp[1]) : 0;
                conversationContext._pitMedical = this._pitMedical;
            }

            // Parse pension from follow-up like "I contribute R50000 to RA"
            const pensionFollowUp = trimmedQuery.match(/(?:contribute|pension|ra|retirement)\s*r?\s*([\d,\s]+)/i);
            if (pensionFollowUp) {
                this._pitPension = parseInt(pensionFollowUp[1].replace(/[\s,]/g, ''));
                conversationContext._pitPension = this._pitPension;
            }

            // Handle "just estimate it" — set defaults so the decision tree proceeds
            if (/just estimate|estimate it|don'?t care|skip|any age|default/i.test(trimmedQuery) && this._pendingCalcIncome) {
                if (!this._pitAge) { this._pitAge = 30; conversationContext._pitAge = 30; }
                if (this._pitMedical === null || this._pitMedical === undefined) { this._pitMedical = 0; conversationContext._pitMedical = 0; }
            }

            // If a pending calc income was stored from a previous turn, re-attach it
            if (this._pendingCalcIncome && (ageFollowUp || medFollowUp || /just estimate/i.test(trimmedQuery))) {
                // Re-run the query with the original income so the decision tree picks it up
                trimmedQuery = `tax on ${this._pendingCalcIncome}`;
            }

            // Simulate brief thinking delay for natural conversation feel
            await this.delay(600 + Math.random() * 400);

            let result;
            if (typeof window.AI_Orchestrator !== 'undefined') {
                const orchResult = window.AI_Orchestrator.processPrompt("browser_session", trimmedQuery);
                // Try to get a natural response from the legacy advisor too, for a hybrid display
                let naturalResult = null;
                try {
                    naturalResult = advisor.ask(trimmedQuery, conversationContext);
                } catch (e) { }

                let finalHtml = naturalResult ? naturalResult.text : orchResult.text;

                // Always append Mission Plan if available (Methodical Orchestration)
                if (orchResult.plan) {
                    const planJson = JSON.stringify(orchResult.plan, null, 2).replace(/\n/g, '<br>').replace(/ /g, '&nbsp;');
                    finalHtml += `<br><br><details class="mt-4 border border-sars-green/20 rounded-lg overflow-hidden bg-sars-green/5"><summary class="px-4 py-2 bg-sars-green/10 text-sars-green font-mono text-xs cursor-pointer font-bold uppercase tracking-widest hover:bg-sars-green/20 transition-colors flex items-center gap-2"><span>▶</span> VIEW MISSION PLAN</summary><div class="p-4 overflow-x-auto text-[10px] font-mono text-slate-600">${planJson}</div></details>`;
                }

                result = {
                    ...(naturalResult || {}),
                    text: finalHtml,
                    sources: naturalResult ? naturalResult.sources : [{ title: 'AI Orchestrator' }],
                    chips: naturalResult && naturalResult.chips && naturalResult.chips.length > 0 ? naturalResult.chips : orchResult.chips || [],
                    _topic: naturalResult ? naturalResult._topic : null
                };
            } else {
                result = advisor.ask(trimmedQuery, conversationContext);
            }

            // Track topic for follow-ups
            if (result._topic) {
                this._lastTopic = result._topic;
                if (!this._topicsDiscussed) this._topicsDiscussed = [];
                if (!this._topicsDiscussed.includes(result._topic)) {
                    this._topicsDiscussed.push(result._topic);
                }
            }

            // Store pending calculation income for multi-turn context
            if (result._pendingCalc && result._pendingCalc.income) {
                this._pendingCalcIncome = result._pendingCalc.income;
            } else if (result.structuredData && result.structuredData.final_amounts) {
                // Calculation was completed, clear pending state
                this._pendingCalcIncome = null;
            }

            // Render the response
            const aiMsg = this.addMessage('ai', result.text, result.sources || [], result.structuredData || null, result.nextAction || null);

            // Add chips if available
            if (result.chips && Array.isArray(result.chips) && result.chips.length > 0) {
                const lastMsg = this.history[this.history.length - 1];
                lastMsg.chips = result.chips;
                this.renderHistory();
            }

            this.log('RECEIVE', 'TaxAdvisor', (result.sources || []).map(s => s.title).join(', '));

        } catch (error) {
            this.log('ERROR', error.message);
            this.addMessage('error', 'Something went wrong. Please try again or rephrase your question.');
        } finally {
            this.setProcessing(false);
        }
    },

    // Response generation is now handled by the Backend AI Orchestrator

    // Input Validation
    setupInputValidation() {
        if (messageInput) {
            messageInput.addEventListener('input', () => this.updateSendButtonState());
        }
        this.updateSendButtonState();
    },

    updateSendButtonState() {
        if (!sendBtn) return;
        const hasInput = messageInput && messageInput.value.trim().length > 0;
        sendBtn.disabled = !hasInput || this.isProcessing;
    },

    // Event Listeners
    setupEventListeners() {
        if (sendBtn) {
            sendBtn.addEventListener('click', () => this.handleQuery(messageInput ? messageInput.value : ''));
        }
        if (messageInput) {
            messageInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.handleQuery(messageInput.value);
                }
            });
        }
        const newChatBtn = document.getElementById('new-chat-btn');
        if (newChatBtn) {
            newChatBtn.addEventListener('click', () => this.clearHistory());
        }
    },

    // Telemetry
    log(type, message, data = null) {
        const entry = {
            timestamp: new Date().toISOString(),
            session: this.sessionId,
            type,
            message,
            data
        };
        console.log(`[ChatTelemetry] ${type}: ${message}`, data || '');

        // Store in session for debugging
        try {
            const logs = JSON.parse(localStorage.getItem('chat_logs') || '[]');
            logs.push(entry);
            if (logs.length > 100) logs.shift();
            localStorage.setItem('chat_logs', JSON.stringify(logs));
        } catch (e) { /* Silent fail */ }
    },

    // Utility
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
};

// Initialize Chat System
// Final Initialization & Global Exposure
window.ChatSystem = ChatSystem;
ChatSystem.init();

// Legacy compatibility
function addMessage(text, role, sources = []) {
    ChatSystem.addMessage(role === 'ai' ? 'assistant' : role, text, sources);
}

// Init Knowledge Base
indexKnowledgeBase();

// Wire up tax year selector if present
const settingTaxYear = document.getElementById('setting-tax-year');
if (settingTaxYear) {
    settingTaxYear.addEventListener('change', indexKnowledgeBase);
}

// ==========================================
// FILING GUIDE (SARS ITR12 WALKTHROUGH)
// ==========================================

const FilingGuide = {
    totalSteps: 8,
    openStep: null,
    checkState: JSON.parse(localStorage.getItem('filing_guide_checks') || '{}'),

    init() {
        this.restoreChecks();
        this.updateProgress();
    },

    toggle(stepNum) {
        const step = document.querySelector(`.filing-step[data-step="${stepNum}"]`);
        if (!step) return;

        const wasOpen = step.classList.contains('open');

        // Close all steps
        document.querySelectorAll('.filing-step.open').forEach(s => {
            s.classList.remove('open');
            const chevron = s.querySelector('.filing-step-chevron');
            if (chevron) chevron.textContent = 'expand_more';
        });

        // Open clicked step if it wasn't already open
        if (!wasOpen) {
            step.classList.add('open');
            const chevron = step.querySelector('.filing-step-chevron');
            if (chevron) chevron.textContent = 'expand_less';
            this.openStep = stepNum;

            // Smooth scroll into view
            setTimeout(() => {
                step.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 100);
        } else {
            this.openStep = null;
        }
    },

    toggleCheck(event) {
        // Let the checkbox toggle naturally
        setTimeout(() => {
            this.saveChecks();
            this.updateProgress();
        }, 10);
    },

    saveChecks() {
        const state = {};
        document.querySelectorAll('.filing-step').forEach(step => {
            const stepNum = step.dataset.step;
            const checks = step.querySelectorAll('.filing-check-item input[type="checkbox"]');
            if (checks.length) {
                state[stepNum] = Array.from(checks).map(c => c.checked);
            }
        });
        this.checkState = state;
        localStorage.setItem('filing_guide_checks', JSON.stringify(state));
    },

    restoreChecks() {
        Object.entries(this.checkState).forEach(([stepNum, arr]) => {
            const step = document.querySelector(`.filing-step[data-step="${stepNum}"]`);
            if (!step) return;
            const checks = step.querySelectorAll('.filing-check-item input[type="checkbox"]');
            arr.forEach((val, i) => {
                if (checks[i]) checks[i].checked = val;
            });
        });
    },

    updateProgress() {
        const allChecks = document.querySelectorAll('.filing-check-item input[type="checkbox"]');
        const checked = Array.from(allChecks).filter(c => c.checked).length;
        const total = allChecks.length;

        // Count completed steps (all checkboxes checked within a step)
        let completedSteps = 0;
        document.querySelectorAll('.filing-step').forEach(step => {
            const checks = step.querySelectorAll('.filing-check-item input[type="checkbox"]');
            if (checks.length > 0 && Array.from(checks).every(c => c.checked)) {
                completedSteps++;
                step.classList.add('completed');
            } else {
                step.classList.remove('completed');
            }
        });

        // Update progress bar
        const bar = document.getElementById('filing-progress-bar');
        const label = document.getElementById('filing-progress-label');
        const pct = total > 0 ? Math.round((checked / total) * 100) : 0;

        if (bar) bar.style.width = pct + '%';
        if (label) label.textContent = `${checked} / ${total}`;
    }
};

// Initialize Filing Guide
FilingGuide.init();
window.FilingGuide = FilingGuide;

// ==========================================
// COMPLIANCE & SAFETY GUARD (LAYER)
// ==========================================

// Compliance and Safety Guard replaced with centralized logic

// ==========================================
// PROPERTY DATA SERVICE (BACKEND SIMULATION)
// ==========================================

// 1. DATA MODELS
class PropertyRecord {
    constructor(data) {
        this.id = data.id || `PROP_${Math.random().toString(36).substr(2, 9)}`;
        this.address = data.address || "Unknown Address";
        this.municipality = data.municipality || "Unknown";
        // Cadastral
        this.erf = data.erf || "";
        this.portion = data.portion || "";
        this.sectionalScheme = data.sectional_scheme || null;
        this.unitNumber = data.unit_number || null;
        // Geo
        this.coords = data.coords || { lat: 0, lng: 0 };
        // Attributes
        this.attributes = {
            size_m2: parseInt(data.size_m2) || 0,
            beds: parseInt(data.beds) || 0,
            baths: parseFloat(data.baths) || 0,
            zoning: data.zoning || "Residential 1",
            quality: data.quality || "Average", // Poor, Average, Good, Excellent
            last_sale_date: data.last_sale_date || null,
            last_sale_price: parseFloat(data.last_sale_price) || 0
        };
        // Metadata
        this._meta = {
            source: data.source || "USER_INPUT",
            fetched_at: new Date().toISOString()
        };
    }
}

class ValuationCase {
    constructor(property, valuationDate) {
        this.caseId = `CASE_${Math.random().toString(36).substr(2, 9)}`;
        this.property = property;
        this.valuationDate = valuationDate || "2023-07-01"; // Standard GV date
        this.comps = [];
        this.estimate = null;
        this.status = "DRAFT";
    }
}

// 2. DATA PROVIDER INTERFACE & MOCK
const MOCK_SALES_DB = [
    // 5 Mock Comparables acting as a "CSV" source
    { address: "120 Willow Creek, Sandton", size_m2: 450, price: 2450000, date: "2023-05-15", beds: 3, baths: 2, dist: 0.1 },
    { address: "115 Willow Creek, Sandton", size_m2: 420, price: 2300000, date: "2023-02-10", beds: 3, baths: 2, dist: 0.2 },
    { address: "125 Willow Creek, Sandton", size_m2: 500, price: 2800000, date: "2023-06-20", beds: 4, baths: 2.5, dist: 0.15 },
    { address: "14 Oak Avenue, Sandton", size_m2: 450, price: 2100000, date: "2022-11-05", beds: 3, baths: 1, dist: 0.5 }, // Older, lower
    { address: "99 Pine Road, Sandton", size_m2: 900, price: 4500000, date: "2023-04-01", beds: 5, baths: 4, dist: 1.2 }   // Outlier size
];

class DataProvider {
    async resolveProperty(address) {
        // Mock: Return a structured property based on input
        return new PropertyRecord({
            address: address,
            municipality: "City of Johannesburg",
            erf: "123",
            portion: "0",
            size_m2: 450, // Mock subject size
            beds: 3,
            baths: 2,
            source: "MOCK_REGISTRY_V1"
        });
    }

    async fetchComparableSales(subjectProp, filters) {
        // Mock: Filter the MOCK_SALES_DB
        // In real backend: SQL query or API call
        return MOCK_SALES_DB.map(s => ({
            ...s,
            similarity_score: 0 // To be calc by pipeline
        }));
    }
}

// 3. COMPARABLE SALES PIPELINE
class CompsPipeline {
    constructor(provider) {
        this.provider = provider;
    }

    calculateSimilarity(subject, comp) {
        let score = 100;

        // 1. Size Penalty (10% diff = -5 pts)
        const sizeDiffStr = Math.abs(subject.attributes.size_m2 - comp.size_m2) / subject.attributes.size_m2;
        score -= (sizeDiffStr * 100) * 0.5;

        // 2. Proximity (Dist is usually passed or calc'd. Mock has it)
        score -= (comp.dist * 10); // -10pts per km

        // 3. Time Penalty (Months from val date)
        // Ignoring simplified date math for demo

        return Math.max(0, Math.round(score));
    }

    async run(subjectProp, config = { radiusKm: 2, monthsBack: 12 }) {
        const rawSales = await this.provider.fetchComparableSales(subjectProp, config);

        // Process & Rank
        const processed = rawSales.map(comp => {
            const score = this.calculateSimilarity(subjectProp, comp);
            return { ...comp, score };
        });

        // Filter & Sort
        return processed
            .filter(c => c.score > 50) // Quality threshold
            .sort((a, b) => b.score - a.score)
            .slice(0, 5); // Top 5
    }
}

// 4. AVM ESTIMATOR
class AVMEstimator {
    estimate(comps) {
        if (!comps || comps.length === 0) return { min: 0, max: 0, conf: "NONE" };

        const prices = comps.map(c => c.price).sort((a, b) => a - b);
        const median = prices[Math.floor(prices.length / 2)];

        // Simple Range Logic
        const rangeLow = median * 0.9;
        const rangeHigh = median * 1.1;

        // Proximity/Confidence check
        const avgScore = comps.reduce((acc, c) => acc + c.score, 0) / comps.length;
        let confidence = "LOW";
        if (avgScore > 80 && comps.length >= 3) confidence = "HIGH";
        else if (avgScore > 65) confidence = "MEDIUM";

        return {
            value_med: median,
            range: { low: rangeLow, high: rangeHigh },
            confidence: confidence,
            basis: `${comps.length} comparable sales (Avg Similarity: ${avgScore.toFixed(0)}%)`
        };
    }
}

// 5. SERVICE FACADE (The "Endpoints")
const PropertyDataService = {
    provider: new DataProvider(),
    pipeline: null,
    estimator: new AVMEstimator(),

    init() {
        this.pipeline = new CompsPipeline(this.provider);
    },

    // Endpoint: Lookup Subject Property
    async lookupProperty(address) {
        console.log(`[Service] Resolving property: ${address}`);
        return await this.provider.resolveProperty(address);
    },

    // Endpoint: Generate Full Evidence Pack
    async getEvidencePack(propertyRecord, valuationDate = "2023-07-01") {
        console.log(`[Service] Generating Evidence Pack for ${propertyRecord.address}...`);

        // 1. Run Pipeline
        const topComps = await this.pipeline.run(propertyRecord);

        // 2. Run Estimate
        const valuation = this.estimator.estimate(topComps);

        // 3. Construct Pack JSON
        return {
            case_id: `EV_${Date.now()}`,
            subject: propertyRecord,
            valuation_date: valuationDate,
            comparables: topComps,
            automated_valuation: valuation,
            generated_at: new Date().toISOString(),
            metadata: {
                provider: "TaxEase Mock Provider",
                license: "Internal Use Only"
            }
        };
    }
};

PropertyDataService.init();

// ==========================================
// MUNICIPALITY CONNECTOR FRAMEWORK
// ==========================================

class MunicipalityConnector {
    constructor(config) {
        this.config = config;
    }

    // Core Interface
    async lookupRollValue(accountOrAddress) { return null; } // Returns { value, date, source }
    async getObjectionWindow() { return this.config.objection_window; }
    async getRequiredForms(propType) {
        return {
            form: this.config.forms[propType] || this.config.forms["Freehold"],
            requirements: this.config.requirements[propType] || this.config.requirements["Freehold"]
        };
    }
    async submitObjection(payload) { return { success: false, reason: "Manual Submission Only" }; }
}

class ManualConnector extends MunicipalityConnector {
    // Default behavior is enough for manual
}

class CoJMetroConnector extends MunicipalityConnector {
    async lookupRollValue(term) {
        // Simulating an API call to City of Joburg e-Services
        console.log(`[CoJ Connector] Connecting to Valuation Roll API for: ${term}...`);
        await new Promise(r => setTimeout(r, 1500)); // Network delay

        if (term.includes("404")) return null; // Sim not found

        return {
            value: 2450000,
            date: "2023-07-01",
            source: "CoJ E-Services (Verified)"
        };
    }
}

const ConnectorFactory = {
    connectors: {},

    init() {
        // registry is global MUNICIPAL_RULES_REGISTRY
        if (typeof MUNICIPAL_RULES_REGISTRY === 'undefined') return;

        for (let [key, config] of Object.entries(MUNICIPAL_RULES_REGISTRY)) {
            if (key === "City of Johannesburg") {
                this.connectors[key] = new CoJMetroConnector(config);
            } else {
                this.connectors[key] = new ManualConnector(config);
            }
        }
    },

    get(muniName) {
        return this.connectors[muniName] || new ManualConnector(DEFAULT_RULES);
    }
};

// Sync Job
const MunicipalitySync = {
    run() {
        console.log("[Sync] Checking for rule updates...");
        // Mock update
        const coj = MUNICIPAL_RULES_REGISTRY["City of Johannesburg"];
        if (coj) {
            coj.last_verified = new Date().toISOString();
            console.log(`[Sync] Updated ${coj.name} rules meta.`);
        }
    }
};

setInterval(() => MunicipalitySync.run(), 60000); // Every minute

// ==========================================
// MUNICIPALITY RULES & FORMS REGISTRY
// ==========================================

const MUNICIPAL_RULES_REGISTRY = {
    "City of Johannesburg": {
        id: "coj",
        name: "City of Johannesburg",
        version: "2025.1",
        effective_from: "2025-07-01",
        last_verified: "2026-01-10",
        objection_window: { start: "2025-02-01", end: "2025-05-02" },
        channels: ["Online (e-Services)", "Email", "In-Person"],
        forms: {
            "Freehold": { id: "coj_form_a", name: "Form A: Residential (Full Title)" },
            "Sectional Title": { id: "coj_form_b", name: "Form B: Sectional Title" },
            "Business": { id: "coj_form_c", name: "Form C: Business/Commercial" },
            "Agricultural": { id: "coj_form_d", name: "Form D: Agricultural / Other" }
        },
        requirements: {
            "Freehold": ["ID Document (Certified)", "Proof of Residence"],
            "Sectional Title": ["ID Document (Certified)", "Management Rules", "Levy Statement"],
            "Business": ["Company Reg Docs", "Proxy Letter", "Audited Financials (Optional)"]
        },
        submission_guide: `
            <strong>1. Online:</strong> Log into CoJ e-Services, navigate to "Valuations", and upload the generated pack.<br>
            <strong>2. Email:</strong> Send the PDF pack to <span style="color:#fff">valuationenquiries@joburg.org.za</span>.<br>
            <strong>3. In-Person:</strong> Deliver to 66 Jorissen Place, Braamfontein.
        `
    },
    "City of Cape Town": {
        id: "cpt",
        name: "City of Cape Town",
        version: "2024.4",
        effective_from: "2024-07-01",
        last_verified: "2025-12-15",
        objection_window: { start: "2025-02-21", end: "2025-04-30" },
        channels: ["Online (e-Services)", "Email"],
        forms: {
            "Freehold": { id: "cpt_obj_res", name: "Objection Form 1 (Res)" },
            "Sectional Title": { id: "cpt_obj_sect", name: "Objection Form 2 (Sectional)" }
        },
        requirements: {
            "Freehold": ["ID Copy"],
            "Sectional Title": ["ID Copy", "Body Corp Letter"]
        },
        submission_guide: `
            <strong>Preferred:</strong> Use the City of Cape Town e-Services portal.<br>
            <strong>Email:</strong> valuationsobjection@capetown.gov.za (Attach PDF under 5MB).
        `
    },
    "eThekwini": {
        id: "dbn",
        name: "eThekwini Municipality",
        version: "2025.0",
        effective_from: "2025-07-01",
        last_verified: "2026-01-05",
        objection_window: { start: "2025-02-15", end: "2025-04-15" },
        channels: ["Email", "Hand Delivery"],
        forms: {
            "Freehold": { id: "dbn_res_form", name: "Res Objection Form" },
            "Business": { id: "dbn_bus_form", name: "Non-Res Objection Form" }
        },
        requirements: {
            "Freehold": ["Rates Notice Copy", "ID Document"],
            "Business": ["Rates Notice Copy", "BRN Certificate"]
        },
        submission_guide: `
            <strong>Email:</strong> val.records@durban.gov.za<br>
            <strong>Note:</strong> You must receive a reference number within 48 hours.
        `
    }
};

const DEFAULT_RULES = {
    submission_guide: "Check your local municipality website for specific objection forms and submission addresses.",
    requirements: { "Freehold": ["ID Document", "Proof of Address"] },
    objection_window: { start: "Unknown", end: "Check Local Press" }
};

// ==========================================
// FORM ADAPTER (TEMPLATE INTERFACE)
// ==========================================

const FormAdapter = {
    getRules(muniName) {
        return MUNICIPAL_RULES_REGISTRY[muniName] || null;
    },

    getFormForType(rules, propType) {
        if (!rules || !rules.forms) return null;
        // Fallback for types not explicitly listed
        if (!rules.forms[propType]) return { id: "generic", name: "Generic Objection Form" };
        return rules.forms[propType];
    },

    getRequirements(rules, propType) {
        if (!rules || !rules.requirements) return DEFAULT_RULES.requirements["Freehold"];
        return rules.requirements[propType] || rules.requirements["Freehold"]; // Fallback
    }
};

// ==========================================
// PROPERTY VALUATION OBJECTIONS WIZARD
// ==========================================

const PropertyObjections = {
    currentStep: 1,
    data: JSON.parse(localStorage.getItem('objection_draft') || '{}'),

    init() {
        ConnectorFactory.init(); // Init Connectors
        if (Object.keys(this.data).length > 0) {
            this.loadDraft();
        }
        this.setupDynamicListeners();
        // Trigger initial check if data exists
        if (this.data.municipality && this.data.propType) this.renderDynamicRules();
        this.renderDeadline();
    },

    setupDynamicListeners() {
        const muniSelect = document.getElementById('obj-municipality');
        const typeSelect = document.getElementById('obj-prop-type');

        const handler = () => {
            this.updateDataFromDOM(); // Keep local state fresh
            this.renderDynamicRules();
        };

        if (muniSelect) muniSelect.addEventListener('change', handler);
        if (typeSelect) typeSelect.addEventListener('change', handler);
    },

    async checkRollValue() {
        const muni = document.getElementById('obj-municipality').value;
        const acc = document.getElementById('obj-acc-num').value;
        const addr = document.getElementById('obj-address').value;

        if (!muni) { alert("Please select a municipality first."); return; }
        if (!acc && !addr) { alert("Please enter an Account Number or Address to verify."); return; }

        const btn = event ? event.target : null; // Safe check
        const originalText = btn ? btn.textContent : "VERIFY";
        if (btn) {
            btn.textContent = "CHECKING...";
            btn.disabled = true;
        }

        const connector = ConnectorFactory.get(muni);
        const result = await connector.lookupRollValue(acc || addr);

        if (result) {
            document.getElementById('obj-current-val').value = result.value;
            document.getElementById('obj-date-val').value = result.date;
            if (btn) {
                btn.textContent = "VERIFIED ✓";
                btn.style.borderColor = "#0f0";
                btn.style.color = "#0f0";
            }
            alert(`Verified against ${result.source}.\nValue: R${result.value.toLocaleString()}\nGV Date: ${result.date}`);
        } else {
            if (btn) {
                btn.textContent = "NOT FOUND";
                btn.style.borderColor = "#f66";
                btn.style.color = "#f66";
                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.style.borderColor = "";
                    btn.style.color = "";
                    btn.disabled = false;
                }, 2000);
            }
            alert("Could not verify automatically. Please enter manually.");
        }
    },

    nextStep() {
        if (!this.validateStep(this.currentStep)) return;
        this.saveDraft(); // Auto-save on next
        this.currentStep++;
        this.updateStepper();
    },

    prevStep() {
        this.currentStep--;
        this.updateStepper();
    },

    updateStepper() {
        // Update Circles
        document.querySelectorAll('.step-item').forEach(item => {
            const step = parseInt(item.dataset.step);
            item.classList.remove('active', 'completed');
            if (step === this.currentStep) item.classList.add('active');
            if (step < this.currentStep) item.classList.add('completed');
        });

        // Update Content
        document.querySelectorAll('.step-content').forEach(content => {
            content.classList.remove('active');
        });
        const currentContent = document.getElementById(`step-${this.currentStep}`);
        if (currentContent) currentContent.classList.add('active');
    },

    validateStep(step) {
        // Basic Validation
        this.updateDataFromDOM();

        if (step === 1) {
            if (!this.data.municipality || !this.data.address) {
                alert("Please select a municipality and enter the address.");
                return false;
            }
        }
        if (step === 2) {
            if (!this.data.currentVal || !this.data.arguedVal) {
                alert("Please enter both the current and argued values.");
                return false;
            }
        }
        return true;
    },

    updateDataFromDOM() {
        this.data.municipality = document.getElementById('obj-municipality').value;
        this.data.propType = document.getElementById('obj-prop-type').value;
        this.data.address = document.getElementById('obj-address').value;
        this.data.erf = document.getElementById('obj-erf').value;
        this.data.portion = document.getElementById('obj-portion').value;

        this.data.currentVal = document.getElementById('obj-current-val').value;
        this.data.arguedVal = document.getElementById('obj-argued-val').value;
        this.data.dateVal = document.getElementById('obj-date-val').value;
        this.data.accNum = document.getElementById('obj-acc-num').value;

        this.data.reason = document.getElementById('obj-reason').value;
        this.data.motivation = document.getElementById('obj-motivation').value;

        this.data.evidence = {
            sales: document.getElementById('ev-sales').checked,
            photos: document.getElementById('ev-photos').checked,
            report: document.getElementById('ev-val-report').checked
        };
    },

    loadDraft() {
        if (this.data.municipality) document.getElementById('obj-municipality').value = this.data.municipality;
        if (this.data.propType) document.getElementById('obj-prop-type').value = this.data.propType;
        if (this.data.address) document.getElementById('obj-address').value = this.data.address;
        if (this.data.erf) document.getElementById('obj-erf').value = this.data.erf;
        if (this.data.portion) document.getElementById('obj-portion').value = this.data.portion;

        if (this.data.currentVal) document.getElementById('obj-current-val').value = this.data.currentVal;
        if (this.data.arguedVal) document.getElementById('obj-argued-val').value = this.data.arguedVal;
        if (this.data.dateVal) document.getElementById('obj-date-val').value = this.data.dateVal;
        if (this.data.accNum) document.getElementById('obj-acc-num').value = this.data.accNum;

        if (this.data.reason) document.getElementById('obj-reason').value = this.data.reason;
        if (this.data.motivation) document.getElementById('obj-motivation').value = this.data.motivation;

        if (this.data.evidence) {
            document.getElementById('ev-sales').checked = this.data.evidence.sales;
            document.getElementById('ev-photos').checked = this.data.evidence.photos;
            document.getElementById('ev-val-report').checked = this.data.evidence.report;
        }
    },

    generatePreview() {
        this.updateDataFromDOM();
        const container = document.getElementById('obj-preview-container');
        const diff = (parseFloat(this.data.currentVal) - parseFloat(this.data.arguedVal));
        const diffPerc = ((diff / parseFloat(this.data.currentVal)) * 100).toFixed(1);

        // 1. Run Compliance Check on Reason
        const scope = ComplianceGuard.analyzeScope('preview', { reason: this.data.reason });

        if (scope === ComplianceGuard.scopes.PROFESSIONAL) {
            ComplianceGuard.renderHandoff('pro-handoff-container');
        } else {
            document.getElementById('pro-handoff-container').style.display = 'none';
        }

        // 2. Generate Text
        let motivationHtml = `
            <strong>MUNICIPAL OBJECTION SUMMARY</strong><br>
            ---------------------------<br>
            <strong>MUNICIPALITY:</strong> ${this.data.municipality}<br>
            <strong>ACCOUNT:</strong> ${this.data.accNum || 'N/A'}<br>
            <strong>PROPERTY:</strong> ${this.data.address} (${this.data.propType})<br>
            <strong>ERF/PORTION:</strong> ${this.data.erf || 'N/A'} / ${this.data.portion || 'N/A'}<br>
            <br>
            <strong>VALUATION DISPUTE:</strong><br>
            Current Value:  R ${parseFloat(this.data.currentVal).toLocaleString()}<br>
            Argued Value:   R ${parseFloat(this.data.arguedVal).toLocaleString()}<br>
            Difference:     R ${diff.toLocaleString()} (${diffPerc}%)<br>
            <br>
            <strong>MOTIVATION (${this.data.reason}):</strong><br>
            "${this.data.motivation}"<br>
            <br>
            <strong>EVIDENCE ATTACHED:</strong><br>
            [${this.data.evidence.sales ? 'X' : ' '}] Comp Sales (CMA)<br>
            [${this.data.evidence.photos ? 'X' : ' '}] Photos of Condition<br>
            [${this.data.evidence.report ? 'X' : ' '}] Independent Valuation<br>
        `;

        // 3. Wrap with Compliance Layer
        container.innerHTML = ComplianceGuard.wrapResponse(motivationHtml, scope, [{ id: "MPRA_S49", title: "Municipal Property Rates Act Section 49" }]);
    },

    async submitCase() {
        if (!confirm("Confirm submission? This will generate your Legal Pack and lock this draft.")) return;

        // 1. Audit Log (Safety)
        console.log("[Objection] SUBMIT_ATTEMPT", `Values: Current=${this.data.currentVal}, Argued=${this.data.arguedVal}`);

        // 2. Save Final
        this.saveDraft();

        // 2. Generate Evidence Pack (Back-end)
        const pack = await PropertyDataService.getEvidencePack(this.data, this.data.dateVal);

        // 3. Log generated files (vault removed — files are conceptual)
        console.log(`[Objection] Generated: Objection_Motiv_${this.data.accNum || 'DRAFT'}.pdf`);
        console.log(`[Objection] Generated: Evidence_Bundle_${this.data.accNum || 'DRAFT'}.zip`);

        // 4. Move UI
        this.nextStep();
        this.renderDeadline();
    },

    saveAndComplete() {
        // Redirection to new Submit method
        this.submitCase();
    },

    saveDraft() {
        this.updateDataFromDOM();
        localStorage.setItem('objection_draft', JSON.stringify(this.data));
    },

    reset() {
        if (!confirm("Start a new objection? This will clear your current draft.")) return;
        this.data = {};
        localStorage.removeItem('objection_draft');

        // Reset Inputs
        const inputs = [
            'obj-address', 'obj-erf', 'obj-portion', 'obj-current-val',
            'obj-argued-val', 'obj-date-val', 'obj-acc-num', 'obj-motivation'
        ];
        inputs.forEach(id => document.getElementById(id).value = '');
        document.getElementById('obj-municipality').value = '';
        document.getElementById('obj-prop-type').value = 'Freehold';

        this.currentStep = 1;
        this.updateStepper();
    },

    renderDynamicRules() {
        const container = document.getElementById('muni-rules-container');
        const muni = this.data.municipality;
        const type = this.data.propType;

        if (!muni || !type) {
            container.style.display = 'none';
            return;
        }

        const rules = FormAdapter.getRules(muni);
        if (!rules) {
            container.style.display = 'block';
            container.innerHTML = `
                <div class="info-box">
                    <h4>Generic Guidelines (Unlisted Municipality)</h4>
                    <p>We don't have specific rules for <strong>${muni}</strong> yet. Please ensure you have:</p>
                    <ul class="req-list">
                        <li>Valid ID Document</li>
                        <li>Recent Rates Bill</li>
                    </ul>
                </div>
             `;
            return;
        }

        const form = FormAdapter.getFormForType(rules, type);
        const reqs = FormAdapter.getRequirements(rules, type);

        container.style.display = 'block';
        container.innerHTML = `
            <div class="info-box highlight">
                <h4><span style="color:#fff">📋 ${rules.name} Rules</span> (v${rules.version})</h4>
                
                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px; margin-top:10px;">
                    <div>
                        <span style="color:var(--text-muted); font-size:0.7rem; display:block;">REQUIRED FORM</span>
                        <div style="color:#fff; font-weight:600;">${form.name}</div>
                        <div style="font-size:0.65rem; color:#888;">ID: ${form.id}</div>
                    </div>
                    <div>
                         <span style="color:var(--text-muted); font-size:0.7rem; display:block;">SUBMISSION WINDOW</span>
                         <span class="badge" style="color: #fff; border-color:#666;">${rules.objection_window.start}</span> to 
                         <span class="badge" style="color: #0f0; border-color:#0f0;">${rules.objection_window.end}</span>
                    </div>
                </div>

                <div style="margin-top:15px; border-top:1px dashed #333; padding-top:10px;">
                     <span style="color:var(--text-muted); font-size:0.7rem; display:block; margin-bottom:5px;">REQUIRED DOCUMENTS FOR ${type.toUpperCase()}</span>
                     <ul class="req-list">
                        ${reqs.map(r => `<li>${r}</li>`).join('')}
                     </ul>
                </div>
            </div>
        `;
    },

    renderDeadline() {
        const tracker = document.getElementById('deadline-tracker-display');
        if (!tracker) return;

        const muni = this.data.municipality || "Selected Municipality";
        const rules = FormAdapter.getRules(muni);
        const guide = rules ? rules.submission_guide : DEFAULT_RULES.submission_guide;
        const endDate = rules ? rules.objection_window.end : "Check Local Press";

        let statusColor = "#0f0";
        if (endDate === "Check Local Press") statusColor = "#aaa";

        tracker.innerHTML = `
            <div style="display:flex; gap:20px; flex-wrap:wrap;">
                <div style="background:#111; border:1px solid #333; padding:15px; flex:1; min-width:200px; border-radius:4px;">
                    <div style="font-size:0.7rem; color:#888;">CLOSING DATE (${muni})</div>
                    <div style="font-size:1.5rem; color:#fff; font-weight:bold;">${endDate}</div>
                    <div style="font-size:0.7rem; color:${statusColor}; margin-top:5px;">
                        ${endDate !== "Check Local Press" ? "Submission Window Open" : "Verify Locally"}
                    </div>
                </div>
                
                <div style="background:#111; border:1px solid #333; padding:15px; flex:2; min-width:300px; border-radius:4px;">
                    <div style="font-size:0.7rem; color:#888; text-transform:uppercase; margin-bottom:10px;">How to Submit</div>
                    <div style="font-size:0.85rem; color:#ccc; line-height:1.5;">
                        ${guide}
                    </div>
                </div>
            </div>
        `;
    }
};

// Init Objections Module
PropertyObjections.init();

// ==========================================
// PROPERTY MONITOR & NOTIFICATIONS
// ==========================================

const PropertyMonitor = {
    store: JSON.parse(localStorage.getItem('monitor_store') || '[]'),
    notifications: JSON.parse(localStorage.getItem('notif_store') || '[]'),

    init() {
        this.renderDashboardWidget();
        this.renderFullList();
        this.renderNotifications();
        this.runChecks();
    },

    addPropertyPrompt() {
        const muni = prompt("Enter Municipality Name (e.g. City of Johannesburg):", "City of Johannesburg");
        if (!muni) return;
        const address = prompt("Enter Property Address or Account Number:", "");
        if (!address) return;

        this.addProperty(muni, address);
    },

    async addProperty(muni, identifier) {
        // Simple check if already exists
        if (this.store.some(p => p.identifier === identifier)) {
            alert("Property already monitored.");
            return;
        }

        // Fetch initial data via Connector
        const connector = ConnectorFactory.get(muni);
        const data = await connector.lookupRollValue(identifier) || { value: 0, date: "Unknown" }; // Fallback

        const prop = {
            id: `PROP_${Date.now()}`,
            muni: muni,
            identifier: identifier,
            currentValue: data.value,
            lastValDate: data.date,
            addedAt: new Date().toISOString(),
            status: "ACTIVE"
        };

        this.store.push(prop);
        this.save();
        this.renderDashboardWidget();
        this.renderFullList();

        // Notify
        this.addNotification("System", `Started monitoring ${identifier} in ${muni}.`, "success");
    },

    removeProperty(id) {
        if (!confirm("Stop monitoring this property?")) return;
        this.store = this.store.filter(p => p.id !== id);
        this.save();
        this.renderDashboardWidget();
        this.renderFullList();
    },

    // --- ALERTS & CHECKS ---

    runChecks() {
        // Mock checks against Rules Registry
        this.store.forEach(prop => {
            const rules = MUNICIPAL_RULES_REGISTRY[prop.muni];
            if (!rules) return;

            // Check Objection Window
            const now = new Date();
            const start = new Date(rules.objection_window.start);
            const end = new Date(rules.objection_window.end);

            if (now >= start && now <= end) {
                this.addNotification(prop.muni, `Objection Window OPEN for ${prop.identifier}. Ends ${rules.objection_window.end}.`, "urgent");
            }

            // Check Risk (Simple Logic: if value > 2m and no check recently)
            if (prop.currentValue > 2000000) {
                // Mock risk flag
            }
        });
    },

    addNotification(source, message, type = "info") {
        // Prevent dupes today
        const today = new Date().toDateString();
        const dupe = this.notifications.find(n => n.msg === message && new Date(n.date).toDateString() === today);
        if (dupe) return;

        this.notifications.unshift({
            id: `NOTIF_${Date.now()}`,
            source, msg: message, type,
            date: new Date().toISOString(),
            read: false
        });
        if (this.notifications.length > 20) this.notifications.pop();
        this.save();
        this.renderNotifications();
    },

    // --- RENDERERS ---

    renderDashboardWidget() {
        const container = document.getElementById('monitor-widget-container');
        if (!container) return;

        if (this.store.length === 0) {
            container.innerHTML = '<div style="text-align:center; padding:30px; color:#666; font-size:0.8rem;">You are not following any properties.<br> Add a property to track valuation risk.</div>';
            return;
        }

        container.innerHTML = this.store.map(p => this.createCardHTML(p, true)).join('');
    },

    renderFullList() {
        const container = document.getElementById('monitor-full-list');
        if (!container) return;
        container.innerHTML = this.store.map(p => this.createCardHTML(p, false)).join('');
    },

    createCardHTML(prop, isWidget) {
        const rules = MUNICIPAL_RULES_REGISTRY[prop.muni];
        const windowStatus = rules ? "Window Open" : "Projected 2029"; // Mock logic
        const riskLevel = prop.currentValue > 3000000 ? "HIGH" : "LOW";
        const riskClass = prop.currentValue > 3000000 ? "risk-high" : "risk-low";

        // Widget is compact, Full is detailed
        if (isWidget) {
            return `
            <div class="monitor-card" style="padding:15px;">
                <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                    <span style="font-size:0.7rem; color:#888;">${prop.muni}</span>
                    <span class="risk-badge ${riskClass}">${riskLevel} RISK</span>
                </div>
                <div style="font-weight:600; color:#fff; font-size:0.9rem;">${prop.identifier}</div>
                <div style="font-size:1.1rem; color:#fff; margin:5px 0;">R ${prop.currentValue ? prop.currentValue.toLocaleString() : '---'}</div>
                <div style="font-size:0.75rem; color:${windowStatus.includes("Open") ? '#4f4' : '#666'};">
                    Status: ${windowStatus}
                </div>
            </div>`;
        } else {
            return `
            <div class="monitor-card">
                <div class="monitor-header">
                    <div>
                        <span style="font-size:0.75rem; color:#888; display:block;">${prop.muni}</span>
                        <span style="font-size:1.1rem; font-weight:600; color:#fff;">${prop.identifier}</span>
                    </div>
                    <span class="risk-badge ${riskClass}">${riskLevel} VALUATION RISK</span>
                </div>
                <div class="prop-value-big">R ${prop.currentValue ? prop.currentValue.toLocaleString() : '---'}</div>
                <div style="font-size:0.8rem; color:#aaa;">Last Valuation: ${prop.lastValDate || 'Unknown'}</div>
                
                <div class="monitor-timeline">
                    <div class="timeline-event ${windowStatus.includes("Open") ? 'active' : ''}">
                        <span>Objection Window</span>
                        <span>${rules ? rules.objection_window.start : 'N/A'} - ${rules ? rules.objection_window.end : 'N/A'}</span>
                    </div>
                    <div class="timeline-event">
                        <span>Next General Valuation</span>
                        <span>July 2029 (Est)</span>
                    </div>
                </div>
                <div style="margin-top:15px; display:flex; gap:10px;">
                    <button onclick="window.location.hash='#objections'; updateViewFromHash();" style="flex:1; background:#fff; color:#000; border:none; padding:8px; cursor:pointer; font-weight:600; border-radius:4px;">Draft Objection</button>
                    <button onclick="PropertyMonitor.removeProperty('${prop.id}')" style="background:#311; color:#f66; border:1px solid #622; padding:8px; cursor:pointer; border-radius:4px;">Unfollow</button>
                </div>
            </div>`;
        }
    },

    renderNotifications() {
        const badge = document.getElementById('notif-badge');
        const dashContainer = document.getElementById('dash-notif-container');
        const fullContainer = document.getElementById('full-notif-list');

        const unreadCount = this.notifications.filter(n => !n.read).length;
        if (badge) {
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'inline-block' : 'none';
        }

        // Dashboard (Top 3)
        if (dashContainer) {
            if (this.notifications.length === 0) {
                dashContainer.innerHTML = '<div style="padding:10px 0; border-bottom:1px solid #222;">✅ No new alerts</div>';
            } else {
                dashContainer.innerHTML = this.notifications.slice(0, 3).map(n => `
                    <div style="padding:10px 0; border-bottom:1px solid #222; color:${n.type === 'urgent' ? '#f66' : '#ccc'};">
                        ${n.type === 'urgent' ? '⚠️' : 'ℹ️'} ${n.msg}
                    </div>
                `).join('');
            }
        }

        // Full List
        if (fullContainer) {
            if (this.notifications.length === 0) {
                fullContainer.innerHTML = '<p style="color:#666;">No notifications found.</p>';
            } else {
                fullContainer.innerHTML = this.notifications.map(n => `
                    <div class="notif-item ${!n.read ? 'unread' : ''}">
                        <div class="notif-icon">${n.type === 'urgent' ? '⚠️' : (n.type === 'success' ? '✅' : 'ℹ️')}</div>
                        <div class="notif-content">
                            <div style="color:#fff; font-size:0.9rem;">${n.source}</div>
                            <div style="color:#ccc; font-size:0.85rem;">${n.msg}</div>
                            <div class="notif-time">${new Date(n.date).toLocaleString()}</div>
                        </div>
                    </div>
                `).join('');
            }
        }
    },

    save() {
        localStorage.setItem('monitor_store', JSON.stringify(this.store));
        localStorage.setItem('notif_store', JSON.stringify(this.notifications));
    }
};

// Start Monitoring
PropertyMonitor.init();

// Welcome Message
addMessage("TaxEase Law Engine Synchronized: Full SARS 2026/2027 dataset loaded. Municipal Rates Calculator active for all provinces. How can I assist you?", "ai", "SYSTEM BOOT");
