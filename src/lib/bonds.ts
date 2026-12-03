export type BrickType = "S" | "H" | "Q";
export type BondId = "english" | "flemish" | "header";

export interface SlotDef {
  type: BrickType;
  /** width in header units: S=2, H=1, Q=0.5 */
  width: number;
}

export interface BondDef {
  id: BondId;
  nameMalay: string;
  nameEnglish: string;
  shortLabel: string;
  tagline: string;
  description: string;
  characteristics: string[];
  uses: string;
  difficulty: 1 | 2 | 3;
  difficultyLabel: string;
  courses: number;
  widthUnits: number;
  palette: BrickType[];
}

export const BRICK_INFO: Record<
  BrickType,
  {
    labelMalay: string;
    labelEnglish: string;
    description: string;
    widthLabel: string;
    widthUnits: number;
    points: number;
    shortSymbol: string;
  }
> = {
  S: {
    labelMalay: "Bata Penjang",
    labelEnglish: "Stretcher",
    description: "Muka panjang bata menghadap keluar",
    widthLabel: "Panjang penuh · 2 unit",
    widthUnits: 2,
    points: 20,
    shortSymbol: "S",
  },
  H: {
    labelMalay: "Bata Kepala",
    labelEnglish: "Header",
    description: "Hujung pendek bata menghadap keluar",
    widthLabel: "Lebar kepala · 1 unit",
    widthUnits: 1,
    points: 10,
    shortSymbol: "H",
  },
  Q: {
    labelMalay: "Separuh Bata",
    labelEnglish: "Half Bat / Queen Closer",
    description: "Bata separuh untuk hujung & anjakan sendi",
    widthLabel: "Setengah unit · ½",
    widthUnits: 0.5,
    points: 5,
    shortSymbol: "½",
  },
};

const S = (n: number): SlotDef[] =>
  Array.from({ length: n }, () => ({ type: "S" as BrickType, width: 2 }));
const H = (n: number): SlotDef[] =>
  Array.from({ length: n }, () => ({ type: "H" as BrickType, width: 1 }));
const Q = (n: number): SlotDef[] =>
  Array.from({ length: n }, () => ({ type: "Q" as BrickType, width: 0.5 }));

export const BONDS: Record<BondId, BondDef> = {
  english: {
    id: "english",
    nameMalay: "Ikatan Inggeris",
    nameEnglish: "English Bond",
    shortLabel: "English",
    tagline: "Lapisan stretcher & header berganti — paling kuat",
    description:
      "Satu lapisan penuh bata memanjang (stretcher), diikuti satu lapisan penuh bata kepala (header). Corak ini sangat kuat dan kukuh kerana sendi menegak tidak selari antara lapisan.",
    characteristics: [
      "Lapisan 1, 3 & 5: semua stretcher (penjang)",
      "Lapisan 2 & 4: semua header, dengan separuh bata di kedua-dua hujung",
      "Sendi menegak tidak selari antara lapisan bersebelahan",
      "Paling kuat berbanding dua ikatan lain",
    ],
    uses: "Dinding utama, dinding galas beban dan bangunan struktur",
    difficulty: 1,
    difficultyLabel: "Mudah",
    courses: 5,
    widthUnits: 12,
    palette: ["S", "H", "Q"],
  },
  flemish: {
    id: "flemish",
    nameMalay: "Ikatan Flemish",
    nameEnglish: "Flemish Bond",
    shortLabel: "Flemish",
    tagline: "Stretcher & header berselang-seli dalam lapisan yang sama",
    description:
      "Dalam setiap lapisan, stretcher dan header disusun berselang-seli. Header pada lapisan atas berada di tengah-tengah stretcher pada lapisan bawah, manakala lapisan genap bermula dengan header untuk menganjak sendi.",
    characteristics: [
      "Setiap lapisan: S – H – S – H berselang-seli",
      "Lapisan genap bermula dengan header untuk menganjak sendi",
      "Header atas duduk di tengah stretcher bawah",
      "Muka dinding kelihatan seimbang dan lebih hiasan",
    ],
    uses: "Fasad bangunan, dinding luaran yang kelihatan dan kerja bata hiasan",
    difficulty: 2,
    difficultyLabel: "Sederhana",
    courses: 5,
    widthUnits: 12,
    palette: ["S", "H"],
  },
  header: {
    id: "header",
    nameMalay: "Ikatan Kepala",
    nameEnglish: "Head / Header Bond",
    shortLabel: "Head Bond",
    tagline: "Semua bata sebagai header — muka pendek semuanya",
    description:
      "Semua bata diletakkan dengan bahagian kepala (header) menghadap keluar. Lapisan berselang-seli dianjak setengah lebar bata supaya sendi menegak tidak selari dan dinding kekal kuat.",
    characteristics: [
      "Semua lapisan: header sahaja, tiada stretcher",
      "Lapisan genap dianjak ½ bata — guna separuh bata di hujung",
      "Anjakan memastikan sendi tidak selari antara lapisan",
      "Banyak keping bata diperlukan kerana setiap bata pendek",
    ],
    uses: "Dinding melengkung, pembetung, lengkungan (arch) dan kerja bata khas",
    difficulty: 3,
    difficultyLabel: "Sukar",
    courses: 5,
    widthUnits: 12,
    palette: ["H", "Q"],
  },
};

export const BOND_ORDER: BondId[] = ["english", "flemish", "header"];

/** Slots for a course. courseFromBottom is 0-based (0 = bottom course). */
export function getSlots(bondId: BondId, courseFromBottom: number): SlotDef[] {
  const odd = courseFromBottom % 2 === 1;
  switch (bondId) {
    case "english":
      return odd ? [...Q(1), ...H(11), ...Q(1)] : S(6);
    case "flemish":
      return odd
        ? [{ type: "H", width: 1 }, ...S(1), { type: "H", width: 1 }, ...S(1), { type: "H", width: 1 }, ...S(1), { type: "H", width: 1 }, ...S(1)]
        : [...S(1), { type: "H", width: 1 }, ...S(1), { type: "H", width: 1 }, ...S(1), { type: "H", width: 1 }, ...S(1), { type: "H", width: 1 }];
    case "header":
      return odd ? [...Q(1), ...H(11), ...Q(1)] : H(12);
  }
}

export function getAllCourses(bondId: BondId): SlotDef[][] {
  const bond = BONDS[bondId];
  return Array.from({ length: bond.courses }, (_, i) => getSlots(bondId, i));
}

export function totalBricks(bondId: BondId): number {
  return getAllCourses(bondId).reduce((sum, c) => sum + c.length, 0);
}

export interface CourseInfo {
  title: string;
  subtitle: string;
  sequenceText: string;
}

export function getCourseInfo(bondId: BondId, courseFromBottom: number): CourseInfo {
  const odd = courseFromBottom % 2 === 1;
  const lapis = courseFromBottom + 1;
  if (bondId === "english") {
    return odd
      ? {
          title: `Lapisan ${lapis} — Header Course`,
          subtitle: "Semua bata kepala (header) + separuh bata di hujung",
          sequenceText: "½ · H · H · H · H · H · H · H · H · H · H · H · ½",
        }
      : {
          title: `Lapisan ${lapis} — Stretcher Course`,
          subtitle: "Semua bata penjang (stretcher) dari hujung ke hujung",
          sequenceText: "S · S · S · S · S · S",
        };
  }
  if (bondId === "flemish") {
    return odd
      ? {
          title: `Lapisan ${lapis} — Bermula dengan Header`,
          subtitle: "Berselang-seli H – S – H – S supaya sendi dianjak",
          sequenceText: "H · S · H · S · H · S · H · S",
        }
      : {
          title: `Lapisan ${lapis} — Bermula dengan Stretcher`,
          subtitle: "Berselang-seli S – H – S – H dalam lapisan ini",
          sequenceText: "S · H · S · H · S · H · S · H",
        };
  }
  // header bond
  return odd
    ? {
        title: `Lapisan ${lapis} — Header Dianjak ½`,
        subtitle: "Semua header, dianjak setengah bata — separuh bata di hujung",
        sequenceText: "½ · H · H · H · H · H · H · H · H · H · H · H · ½",
      }
  : {
      title: `Lapisan ${lapis} — Semua Header`,
      subtitle: "Semua bata kepala (header), tiada stretcher langsung",
      sequenceText: "H · H · H · H · H · H · H · H · H · H · H · H",
    };
}

export const BRICK_COLORS: Record<BrickType, string[]> = {
  S: ["#bc5233", "#b04a2c", "#c25c38", "#aa4629", "#b8532f"],
  H: ["#9f4226", "#934026", "#a84a2c", "#8f3d24", "#9c4630"],
  Q: ["#cf7a45", "#c6713d", "#d4824e"],
};

export function brickColor(type: BrickType, seed: number): string {
  const arr = BRICK_COLORS[type];
  const idx = Math.abs(seed * 7 + type.charCodeAt(0) * 3) % arr.length;
  return arr[idx];
}
