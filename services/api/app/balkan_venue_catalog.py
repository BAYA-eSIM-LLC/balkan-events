"""Initial Balkan venue directory for the Super Admin catalog.

This is a discovery seed, not a verified seating-plan database. Capacities and
seat layouts are intentionally omitted until confirmed by the venue/operator.
"""
BALKAN_COUNTRIES = [
    {"code": "AL", "alpha3": "ALB", "name": "Albania", "local": "Shqipëria", "currency": "ALL", "timezone": "Europe/Tirane"},
    {"code": "BA", "alpha3": "BIH", "name": "Bosnia and Herzegovina", "local": "Bosna i Hercegovina", "currency": "BAM", "timezone": "Europe/Sarajevo"},
    {"code": "BG", "alpha3": "BGR", "name": "Bulgaria", "local": "България", "currency": "BGN", "timezone": "Europe/Sofia"},
    {"code": "HR", "alpha3": "HRV", "name": "Croatia", "local": "Hrvatska", "currency": "EUR", "timezone": "Europe/Zagreb"},
    {"code": "GR", "alpha3": "GRC", "name": "Greece", "local": "Ελλάδα", "currency": "EUR", "timezone": "Europe/Athens"},
    {"code": "XK", "alpha3": "XKX", "name": "Kosovo", "local": "Kosova", "currency": "EUR", "timezone": "Europe/Belgrade"},
    {"code": "ME", "alpha3": "MNE", "name": "Montenegro", "local": "Crna Gora", "currency": "EUR", "timezone": "Europe/Podgorica"},
    {"code": "MK", "alpha3": "MKD", "name": "North Macedonia", "local": "Северна Македонија", "currency": "MKD", "timezone": "Europe/Skopje"},
    {"code": "RO", "alpha3": "ROU", "name": "Romania", "local": "România", "currency": "RON", "timezone": "Europe/Bucharest"},
    {"code": "RS", "alpha3": "SRB", "name": "Serbia", "local": "Srbija", "currency": "RSD", "timezone": "Europe/Belgrade"},
    {"code": "SI", "alpha3": "SVN", "name": "Slovenia", "local": "Slovenija", "currency": "EUR", "timezone": "Europe/Ljubljana"},
]

# Venue names and cities are starter records for admin verification.
# source_url points to a public discovery directory, not proof of a current
# capacity or an authoritative seating plan.
VENUE_CATALOG = [
    {"id":"ba-sarajevo-zetra","name":"Olimpijska dvorana Juan Antonio Samaranch (Zetra)","city":"Sarajevo","country":"BA","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Bosnia_and_Herzegovina"},
    {"id":"ba-sarajevo-skenderija","name":"Dvorana Mirza Delibašić – Skenderija","city":"Sarajevo","country":"BA","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Bosnia_and_Herzegovina"},
    {"id":"ba-sarajevo-kosevo","name":"Stadion Asim Ferhatović Hase (Koševo)","city":"Sarajevo","country":"BA","type":"stadium","source_url":"https://en.wikipedia.org/wiki/List_of_music_venues_in_Europe"},
    {"id":"ba-tuzla-mejdan","name":"Dvorana Mejdan","city":"Tuzla","country":"BA","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Bosnia_and_Herzegovina"},
    {"id":"ba-tuzla-bkc","name":"Bosanski kulturni centar Tuzla","city":"Tuzla","country":"BA","type":"theatre","source_url":"https://en.wikipedia.org/wiki/List_of_music_venues_in_Europe"},
    {"id":"ba-zenica-arena","name":"Arena „Husejin Smajlović“","city":"Zenica","country":"BA","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Bosnia_and_Herzegovina"},
    {"id":"ba-siroki-pecara","name":"Dvorana Pecara","city":"Široki Brijeg","country":"BA","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Bosnia_and_Herzegovina"},
    {"id":"hr-zagreb-arena","name":"Arena Zagreb","city":"Zagreb","country":"HR","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Europe"},
    {"id":"hr-zagreb-dom-sportova","name":"Dom sportova","city":"Zagreb","country":"HR","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_music_venues_in_Europe"},
    {"id":"hr-zagreb-lisinski","name":"Koncertna dvorana Vatroslava Lisinskog","city":"Zagreb","country":"HR","type":"concert_hall","source_url":"https://en.wikipedia.org/wiki/List_of_concert_halls"},
    {"id":"hr-split-gripa","name":"Športska dvorana Gripe","city":"Split","country":"HR","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Europe"},
    {"id":"hr-zadar-kresimir","name":"Dvorana Krešimira Ćosića","city":"Zadar","country":"HR","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Europe"},
    {"id":"hr-pula-arena","name":"Pula Arena","city":"Pula","country":"HR","type":"open_air","source_url":"https://en.wikipedia.org/wiki/List_of_music_venues_in_Europe"},
    {"id":"hr-split-poljud","name":"Stadion Poljud","city":"Split","country":"HR","type":"stadium","source_url":"https://en.wikipedia.org/wiki/List_of_music_venues_in_Europe"},
    {"id":"rs-belgrade-arena","name":"Beogradska arena","city":"Beograd","country":"RS","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Europe"},
    {"id":"rs-belgrade-sava","name":"Sava Centar","city":"Beograd","country":"RS","type":"convention","source_url":"https://en.wikipedia.org/wiki/List_of_music_venues_in_Europe"},
    {"id":"rs-belgrade-tasmajdan","name":"Stadion Tašmajdan","city":"Beograd","country":"RS","type":"stadium","source_url":"https://en.wikipedia.org/wiki/List_of_music_venues_in_Europe"},
    {"id":"rs-novi-sad-spens","name":"SPENS – Sportski i poslovni centar Vojvodina","city":"Novi Sad","country":"RS","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Europe"},
    {"id":"rs-nis-cair","name":"Sportski centar Čair","city":"Niš","country":"RS","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Europe"},
    {"id":"me-podgorica-moraca","name":"Morača Sports Center","city":"Podgorica","country":"ME","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Europe"},
    {"id":"me-podgorica-stadium","name":"Stadion pod Goricom","city":"Podgorica","country":"ME","type":"stadium","source_url":"https://en.wikipedia.org/wiki/List_of_music_venues_in_Europe"},
    {"id":"si-ljubljana-stozice","name":"Arena Stožice","city":"Ljubljana","country":"SI","type":"arena","source_url":"https://www.europeanmusic.eu/wp-content/uploads/2024/05/SLOVENIA-MUSIC-MARKET-PROFILE.pdf"},
    {"id":"si-ljubljana-tivoli","name":"Dvorana Tivoli","city":"Ljubljana","country":"SI","type":"arena","source_url":"https://www.europeanmusic.eu/wp-content/uploads/2024/05/SLOVENIA-MUSIC-MARKET-PROFILE.pdf"},
    {"id":"si-ljubljana-cankarjev","name":"Cankarjev dom","city":"Ljubljana","country":"SI","type":"concert_hall","source_url":"https://www.europeanmusic.eu/wp-content/uploads/2024/05/SLOVENIA-MUSIC-MARKET-PROFILE.pdf"},
    {"id":"mk-skopje-boris","name":"Boris Trajkovski Sports Center","city":"Skopje","country":"MK","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_North_Macedonia"},
    {"id":"mk-skopje-jane","name":"Jane Sandanski Arena","city":"Skopje","country":"MK","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_North_Macedonia"},
    {"id":"mk-skopje-national","name":"Toše Proeski National Arena","city":"Skopje","country":"MK","type":"stadium","source_url":"https://en.wikipedia.org/wiki/List_of_music_venues_in_Europe"},
    {"id":"al-tirana-air","name":"Air Albania Stadium","city":"Tirana","country":"AL","type":"stadium","source_url":"https://theeuropeblog.com/directories/stadiums/"},
    {"id":"al-tirana-congress","name":"Palace of Congresses","city":"Tirana","country":"AL","type":"convention","source_url":"https://en.wikipedia.org/wiki/List_of_concert_halls"},
    {"id":"xk-pristina-youth","name":"Palace of Youth and Sports","city":"Pristina","country":"XK","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Europe"},
    {"id":"xk-pristina-fadil","name":"Fadil Vokrri Stadium","city":"Pristina","country":"XK","type":"stadium","source_url":"https://theeuropeblog.com/directories/stadiums/"},
    {"id":"bg-sofia-arena","name":"Arena 8888 Sofia","city":"Sofia","country":"BG","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_music_venues_in_Europe"},
    {"id":"bg-sofia-ndk","name":"National Palace of Culture (NDK)","city":"Sofia","country":"BG","type":"convention","source_url":"https://en.wikipedia.org/wiki/List_of_concert_halls"},
    {"id":"bg-plovdiv-kolodruma","name":"Kolodruma","city":"Plovdiv","country":"BG","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Europe"},
    {"id":"gr-athens-oaka","name":"OAKA Olympic Indoor Hall","city":"Athens","country":"GR","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Europe"},
    {"id":"gr-athens-sef","name":"Peace and Friendship Stadium","city":"Piraeus","country":"GR","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Europe"},
    {"id":"gr-athens-panathenaic","name":"Panathenaic Stadium","city":"Athens","country":"GR","type":"stadium","source_url":"https://en.wikipedia.org/wiki/List_of_music_venues_in_Europe"},
    {"id":"ro-bucharest-arena","name":"Arena Națională","city":"Bucharest","country":"RO","type":"stadium","source_url":"https://theeuropeblog.com/directories/stadiums/"},
    {"id":"ro-bucharest-sala","name":"Sala Polivalentă","city":"Bucharest","country":"RO","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Europe"},
    {"id":"ro-cluj-bt","name":"BTarena","city":"Cluj-Napoca","country":"RO","type":"arena","source_url":"https://en.wikipedia.org/wiki/List_of_indoor_arenas_in_Europe"},
]
