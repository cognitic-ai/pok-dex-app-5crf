import { useState, useEffect } from "react";
import { ScrollView, Text, View, ActivityIndicator } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Image } from "expo-image";
import * as AC from "@bacons/apple-colors";

interface PokemonDetail {
  id: number;
  name: string;
  types: string[];
  sprite: string;
  height: number;
  weight: number;
  abilities: string[];
  stats: { name: string; value: number }[];
  description: string;
}

const TYPE_COLORS: Record<string, string> = {
  normal: "#A8A878",
  fire: "#F08030",
  water: "#6890F0",
  electric: "#F8D030",
  grass: "#78C850",
  ice: "#98D8D8",
  fighting: "#C03028",
  poison: "#A040A0",
  ground: "#E0C068",
  flying: "#A890F0",
  psychic: "#F85888",
  bug: "#A8B820",
  rock: "#B8A038",
  ghost: "#705898",
  dragon: "#7038F8",
  dark: "#705848",
  steel: "#B8B8D0",
  fairy: "#EE99AC",
};

export default function PokemonDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [pokemon, setPokemon] = useState<PokemonDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPokemonDetail() {
      try {
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
        const data = await response.json();

        // Fetch species data for description
        const speciesResponse = await fetch(data.species.url);
        const speciesData = await speciesResponse.json();
        const description = speciesData.flavor_text_entries
          .find((entry: any) => entry.language.name === "en")
          ?.flavor_text.replace(/\f/g, " ");

        setPokemon({
          id: data.id,
          name: data.name,
          types: data.types.map((t: any) => t.type.name),
          sprite: data.sprites.other["official-artwork"].front_default,
          height: data.height / 10, // Convert to meters
          weight: data.weight / 10, // Convert to kg
          abilities: data.abilities.map((a: any) => a.ability.name),
          stats: data.stats.map((s: any) => ({
            name: s.stat.name,
            value: s.base_stat,
          })),
          description: description || "No description available.",
        });
      } catch (error) {
        console.error("Error fetching Pokemon detail:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchPokemonDetail();
  }, [id]);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: AC.systemBackground,
        }}
      >
        <ActivityIndicator size="large" color={AC.systemBlue} />
      </View>
    );
  }

  if (!pokemon) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: AC.systemBackground,
        }}
      >
        <Text style={{ color: AC.label, fontSize: 18 }}>Pokemon not found</Text>
      </View>
    );
  }

  const statNames: Record<string, string> = {
    hp: "HP",
    attack: "Attack",
    defense: "Defense",
    "special-attack": "Sp. Atk",
    "special-defense": "Sp. Def",
    speed: "Speed",
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{
        backgroundColor: AC.systemBackground,
      }}
    >
      <View style={{ padding: 20, gap: 24 }}>
        {/* Header Section */}
        <View style={{ alignItems: "center", gap: 12 }}>
          <View
            style={{
              width: 200,
              height: 200,
              backgroundColor: AC.secondarySystemBackground,
              borderRadius: 100,
              borderCurve: "continuous",
              justifyContent: "center",
              alignItems: "center",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.15,
              shadowRadius: 12,
            }}
          >
            <Image
              source={{ uri: pokemon.sprite }}
              style={{ width: 180, height: 180 }}
              contentFit="contain"
            />
          </View>
          <View style={{ alignItems: "center", gap: 4 }}>
            <Text
              style={{
                fontSize: 14,
                color: AC.secondaryLabel,
                fontWeight: "600",
              }}
            >
              #{pokemon.id.toString().padStart(3, "0")}
            </Text>
            <Text
              style={{
                fontSize: 32,
                fontWeight: "700",
                color: AC.label,
                textTransform: "capitalize",
              }}
            >
              {pokemon.name}
            </Text>
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {pokemon.types.map((type) => (
              <View
                key={type}
                style={{
                  backgroundColor: TYPE_COLORS[type] || AC.systemGray,
                  paddingHorizontal: 16,
                  paddingVertical: 6,
                  borderRadius: 16,
                  borderCurve: "continuous",
                }}
              >
                <Text
                  style={{
                    color: "white",
                    fontSize: 14,
                    fontWeight: "600",
                    textTransform: "capitalize",
                  }}
                >
                  {type}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Description Section */}
        <View
          style={{
            backgroundColor: AC.secondarySystemBackground,
            padding: 16,
            borderRadius: 16,
            borderCurve: "continuous",
          }}
        >
          <Text
            style={{
              fontSize: 16,
              color: AC.label,
              lineHeight: 24,
            }}
          >
            {pokemon.description}
          </Text>
        </View>

        {/* Physical Info Section */}
        <View style={{ gap: 12 }}>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "600",
              color: AC.label,
            }}
          >
            Physical Info
          </Text>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <View
              style={{
                flex: 1,
                backgroundColor: AC.secondarySystemBackground,
                padding: 16,
                borderRadius: 16,
                borderCurve: "continuous",
                alignItems: "center",
                gap: 4,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  color: AC.secondaryLabel,
                  fontWeight: "500",
                }}
              >
                Height
              </Text>
              <Text
                style={{
                  fontSize: 24,
                  fontWeight: "700",
                  color: AC.label,
                }}
              >
                {pokemon.height} m
              </Text>
            </View>
            <View
              style={{
                flex: 1,
                backgroundColor: AC.secondarySystemBackground,
                padding: 16,
                borderRadius: 16,
                borderCurve: "continuous",
                alignItems: "center",
                gap: 4,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  color: AC.secondaryLabel,
                  fontWeight: "500",
                }}
              >
                Weight
              </Text>
              <Text
                style={{
                  fontSize: 24,
                  fontWeight: "700",
                  color: AC.label,
                }}
              >
                {pokemon.weight} kg
              </Text>
            </View>
          </View>
        </View>

        {/* Abilities Section */}
        <View style={{ gap: 12 }}>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "600",
              color: AC.label,
            }}
          >
            Abilities
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {pokemon.abilities.map((ability) => (
              <View
                key={ability}
                style={{
                  backgroundColor: AC.secondarySystemBackground,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 12,
                  borderCurve: "continuous",
                }}
              >
                <Text
                  style={{
                    color: AC.label,
                    fontSize: 14,
                    fontWeight: "500",
                    textTransform: "capitalize",
                  }}
                >
                  {ability.replace("-", " ")}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Stats Section */}
        <View style={{ gap: 12 }}>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "600",
              color: AC.label,
            }}
          >
            Base Stats
          </Text>
          <View
            style={{
              backgroundColor: AC.secondarySystemBackground,
              padding: 16,
              borderRadius: 16,
              borderCurve: "continuous",
              gap: 12,
            }}
          >
            {pokemon.stats.map((stat) => (
              <View key={stat.name} style={{ gap: 6 }}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      color: AC.label,
                      fontWeight: "500",
                      textTransform: "capitalize",
                    }}
                  >
                    {statNames[stat.name] || stat.name}
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: AC.secondaryLabel,
                      fontWeight: "600",
                    }}
                  >
                    {stat.value}
                  </Text>
                </View>
                <View
                  style={{
                    height: 8,
                    backgroundColor: AC.tertiarySystemBackground,
                    borderRadius: 4,
                    borderCurve: "continuous",
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      width: `${Math.min((stat.value / 255) * 100, 100)}%`,
                      height: "100%",
                      backgroundColor: AC.systemBlue,
                    }}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
