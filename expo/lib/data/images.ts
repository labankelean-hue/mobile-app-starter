import type { ImageSource } from "expo-image";

// Bundled sample pictures, by key. A post from the API carries a URL instead and falls through to `uri`.
const samples: Record<string, { source: number; ratio: number }> = {
  robotics: { source: require("../../assets/post-robotics.jpg"), ratio: 4 / 3 },
  football: { source: require("../../assets/post-football.jpg"), ratio: 4 / 3 },
  library: { source: require("../../assets/post-library.jpg"), ratio: 4 / 5 },
  concert: { source: require("../../assets/post-concert.jpg"), ratio: 4 / 3 },
  graduation: { source: require("../../assets/post-graduation.jpg"), ratio: 4 / 5 },
  hackathon: { source: require("../../assets/post-hackathon.jpg"), ratio: 4 / 3 },
};

export function imageFor(image: string): { source: ImageSource | number; ratio: number } {
  return samples[image] ?? { source: { uri: image }, ratio: 4 / 3 };
}
