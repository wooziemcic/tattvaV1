import React from "react";
import { Image, View } from "react-native";

type Props = {
  size?: number;
  opacity?: number;
};

export default function TattvaBrand({ size = 120, opacity = 0.9 }: Props) {
  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      <Image
        source={require("../assets/tattva.png")}
        style={{
          width: size,
          height: size,
          opacity,
        }}
        resizeMode="contain"
      />
    </View>
  );
}
