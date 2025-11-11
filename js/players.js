/* players.js */

const futbolcuVerileri = [
  // Yüksek Profilli Yıldızlar
  { ad: "Kylian Mbappé", ulke: "Fransa", pozisyon: "Forvet", kulup_listesi: ["Real Madrid"], dogum_tarihi: "1998-12-20", boy: 178 },
  { ad: "Erling Haaland", ulke: "Norveç", pozisyon: "Forvet", kulup_listesi: ["Manchester City"], dogum_tarihi: "2000-07-21", boy: 194 },
  { ad: "Lionel Messi", ulke: "Arjantin", pozisyon: "Forvet", kulup_listesi: ["Inter Miami"], dogum_tarihi: "1987-06-24", boy: 170 },
  { ad: "Cristiano Ronaldo", ulke: "Portekiz", pozisyon: "Forvet", kulup_listesi: ["Al Nassr"], dogum_tarihi: "1985-02-05", boy: 187 },
  { ad: "Mohamed Salah", ulke: "Mısır", pozisyon: "Forvet", kulup_listesi: ["Liverpool"], dogum_tarihi: "1992-06-15", boy: 175 },
  { ad: "Kevin De Bruyne", ulke: "Belçika", pozisyon: "Orta Saha", kulup_listesi: ["Manchester City"], dogum_tarihi: "1991-06-28", boy: 181 },
  { ad: "Luka Modrić", ulke: "Hırvatistan", pozisyon: "Orta Saha", kulup_listesi: ["Real Madrid"], dogum_tarihi: "1985-09-09", boy: 172 },
  { ad: "Virgil van Dijk", ulke: "Hollanda", pozisyon: "Defans", kulup_listesi: ["Liverpool"], dogum_tarihi: "1991-07-08", boy: 193 },
  { ad: "Alphonso Davies", ulke: "Kanada", pozisyon: "Defans", kulup_listesi: ["Bayern Münih"], dogum_tarihi: "2000-11-02", boy: 183 },
  { ad: "Antoine Griezmann", ulke: "Fransa", pozisyon: "Forvet", kulup_listesi: ["Atletico Madrid"], dogum_tarihi: "1991-03-21", boy: 176 },

  // Süper Lig Oyuncuları
  { ad: "Mauro Icardi", ulke: "Arjantin", pozisyon: "Forvet", kulup_listesi: ["Galatasaray"], dogum_tarihi: "1993-02-19", boy: 181 },
  { ad: "Edin Džeko", ulke: "Bosna Hersek", pozisyon: "Forvet", kulup_listesi: ["Fenerbahçe"], dogum_tarihi: "1986-03-17", boy: 193 },
  { ad: "Dries Mertens", ulke: "Belçika", pozisyon: "Forvet", kulup_listesi: ["Galatasaray"], dogum_tarihi: "1987-05-06", boy: 169 },
  { ad: "Dušan Tadić", ulke: "Sırbistan", pozisyon: "Forvet", kulup_listesi: ["Fenerbahçe"], dogum_tarihi: "1988-11-20", boy: 181 },
  { ad: "Vincent Aboubakar", ulke: "Kamerun", pozisyon: "Forvet", kulup_listesi: ["Beşiktaş"], dogum_tarihi: "1992-01-22", boy: 184 },
  { ad: "Cengiz Ünder", ulke: "Türkiye", pozisyon: "Forvet", kulup_listesi: ["Fenerbahçe"], dogum_tarihi: "1997-07-14", boy: 173 },

  // Genç Yetenekler
  { ad: "Jude Bellingham", ulke: "İngiltere", pozisyon: "Orta Saha", kulup_listesi: ["Real Madrid"], dogum_tarihi: "2003-06-29", boy: 186 },
  { ad: "Jamal Musiala", ulke: "Almanya", pozisyon: "Orta Saha", kulup_listesi: ["Bayern Münih"], dogum_tarihi: "2003-02-26", boy: 184 },
  { ad: "Gavi", ulke: "İspanya", pozisyon: "Orta Saha", kulup_listesi: ["Barcelona"], dogum_tarihi: "2004-08-05", boy: 173 },
  { ad: "Bukayo Saka", ulke: "İngiltere", pozisyon: "Forvet", kulup_listesi: ["Arsenal"], dogum_tarihi: "2001-09-05", boy: 178 },

  // Defans ve Kaleciler
  { ad: "Manuel Neuer", ulke: "Almanya", pozisyon: "Kaleci", kulup_listesi: ["Bayern Münih"], dogum_tarihi: "1986-03-27", boy: 193 },
  { ad: "Thibaut Courtois", ulke: "Belçika", pozisyon: "Kaleci", kulup_listesi: ["Real Madrid"], dogum_tarihi: "1992-05-11", boy: 200 },
  { ad: "Reece James", ulke: "İngiltere", pozisyon: "Defans", kulup_listesi: ["Chelsea"], dogum_tarihi: "1999-12-08", boy: 182 },
  { ad: "Ruben Dias", ulke: "Portekiz", pozisyon: "Defans", kulup_listesi: ["Manchester City"], dogum_tarihi: "1997-05-14", boy: 186 },
  { ad: "Theo Hernández", ulke: "Fransa", pozisyon: "Defans", kulup_listesi: ["AC Milan"], dogum_tarihi: "1997-10-06", boy: 184 },

  // Diğer Orta Saha ve Forvetler
  { ad: "Bruno Fernandes", ulke: "Portekiz", pozisyon: "Orta Saha", kulup_listesi: ["Manchester United"], dogum_tarihi: "1994-09-08", boy: 179 },
  { ad: "Federico Valverde", ulke: "Uruguay", pozisyon: "Orta Saha", kulup_listesi: ["Real Madrid"], dogum_tarihi: "1998-07-22", boy: 182 },
  { ad: "N'Golo Kanté", ulke: "Fransa", pozisyon: "Orta Saha", kulup_listesi: ["Al-Ittihad"], dogum_tarihi: "1991-03-29", boy: 168 },
  { ad: "Sadio Mané", ulke: "Senegal", pozisyon: "Forvet", kulup_listesi: ["Al Nassr"], dogum_tarihi: "1992-04-10", boy: 175 },
  { ad: "Harry Kane", ulke: "İngiltere", pozisyon: "Forvet", kulup_listesi: ["Bayern Münih"], dogum_tarihi: "1993-07-28", boy: 185 },
  { ad: "Victor Osimhen", ulke: "Nijerya", pozisyon: "Forvet", kulup_listesi: ["Napoli"], dogum_tarihi: "1998-12-29", boy: 186 },
  { ad: "Rafael Leão", ulke: "Portekiz", pozisyon: "Forvet", kulup_listesi: ["AC Milan"], dogum_tarihi: "1999-06-10", boy: 188 },
  { ad: "Warren Zaïre-Emery", ulke: "Fransa", pozisyon: "Orta Saha", kulup_listesi: ["Paris Saint-Germain"], dogum_tarihi: "2006-03-08", boy: 178 }
];
