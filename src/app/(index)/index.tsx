import { useState, useEffect } from "react";
import { ScrollView, Text, View, Pressable, ActivityIndicator } from "react-native";
import { Link } from "expo-router";
import * as AC from "@bacons/apple-colors";
import { useNavigation } from "expo-router";

interface Pokemon {
  id: number;
  name: string;
  types: string[];
  sprite: string;
}

function useSearch(options: any = {}) {
  const [search, setSearch] = useState("");
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      headerSearchBarOptions: {
        placeholder: "Search Pokemon",
        ...options,
        onChangeText(e: any) {
          setSearch(e.nativeEvent.text);
          options.onChangeText?.(e);
        },
        onSearchButtonPress(e: any) {
          setSearch(e.nativeEvent.text);
          options.onSearchButtonPress?.(e);
        },
        onCancelButtonPress(e: any) {
          setSearch("");
          options.onCancelButtonPress?.(e);
        },
      },
    });
  }, [options, navigation]);

  return search;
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

export default function IndexRoute() {
  const [pokemon, setPokemon] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);
  const search = useSearch();

  useEffect(() => {
    async function fetchPokemon() {
      try {
        // Fetch first 151 Pokemon (Gen 1)
        const response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=151");
        const data = await response.json();

        // Fetch details for each Pokemon
        const pokemonDetails = await Promise.all(
          data.results.map(async (p: any, index: number) => {
            const detailResponse = await fetch(p.url);
            const detail = await detailResponse.json();
            return {
              id: index + 1,
              name: detail.name,
              types: detail.types.map((t: any) => t.type.name),
              sprite: detail.sprites.other["official-artwork"].front_default,
            };
          })
        );

        setPokemon(pokemonDetails);
      } catch (error) {
        console.error("Error fetching Pokemon:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchPokemon();
  }, []);

  const filteredPokemon = search
    ? pokemon.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.id.toString().includes(search)
      )
    : pokemon;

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

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{
        backgroundColor: AC.systemBackground,
      }}
    >
      <View style={{ padding: 16, gap: 12 }}>
        {filteredPokemon.map((p) => (
          <Link key={p.id} href={`/(index)/${p.id}`} asChild>
            <Pressable
              style={({ pressed }) => ({
                backgroundColor: AC.secondarySystemBackground,
                borderRadius: 16,
                borderCurve: "continuous",
                padding: 16,
                flexDirection: "row",
                alignItems: "center",
                gap: 16,
                opacity: pressed ? 0.6 : 1,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 8,
              })}
            >
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  backgroundColor: AC.tertiarySystemBackground,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 40 }}>
                  {p.sprite ? "🔮" : "❓"}
                </Text>
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Text
                    style={{
                      fontSize: 12,
                      color: AC.secondaryLabel,
                      fontWeight: "600",
                    }}
                  >
                    #{p.id.toString().padStart(3, "0")}
                  </Text>
                  <Text
                    style={{
                      fontSize: 20,
                      fontWeight: "600",
                      color: AC.label,
                      textTransform: "capitalize",
                    }}
                  >
                    {p.name}
                  </Text>
                </View>
                <View style={{ flexDirection: "row", gap: 6 }}>
                  {p.types.map((type) => (
                    <View
                      key={type}
                      style={{
                        backgroundColor: TYPE_COLORS[type] || AC.systemGray,
                        paddingHorizontal: 12,
                        paddingVertical: 4,
                        borderRadius: 12,
                        borderCurve: "continuous",
                      }}
                    >
                      <Text
                        style={{
                          color: "white",
                          fontSize: 12,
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
            </Pressable>
          </Link>
        ))}
      </View>
    </ScrollView>
  );
}
