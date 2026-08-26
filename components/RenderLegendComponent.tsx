import { Text, View } from "react-native";
import { useAppTheme } from "@/theme/useAppTheme";

interface LegendItem {
  value: number;
  color: string;
  category: string;
  amount: number;
}

interface RenderLegendComponentProps {
  data: LegendItem[];
}

const renderDot = (color: string) => {
  return (
    <View
      style={{
        height: 10,
        width: 10,
        borderRadius: 5,
        backgroundColor: color,
        marginRight: 10,
      }}
    />
  );
};

const RenderLegendComponent = ({ data = [] }: RenderLegendComponentProps) => {
  const theme = useAppTheme();

  if (data.length === 0) {
    return (
      <View style={{
        alignItems:"center",
        alignSelf:"center",
        justifyContent:"center",
        marginLeft:20,
        marginVertical:15
      }}>
        <Text style={{color: theme.textMuted}}>No data available</Text>
      </View>
    );
  }

  return (
    <View style={{
      alignItems:"center",
      alignSelf:"center",
      justifyContent:"center",
      marginLeft:20,
      marginVertical:15
    }}>
      {data.slice(0, 4).map((item, index) => (
        <View
          key={index}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            width: 180,
            marginBottom: 8,
          }}>
          {renderDot(item.color)}
          <Text style={{color: theme.text, fontSize: 12}}>
            {item.category}: {item.value}%
          </Text>
        </View>
      ))}
    </View>
  );
};

export default RenderLegendComponent;