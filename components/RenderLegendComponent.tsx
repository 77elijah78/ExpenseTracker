import { Text, View } from "react-native";

interface LegendItem {
  value: number;
  color: string;
  category: string;
  amount: number;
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


const renderLegendComponent = (data: LegendItem[] = []) => {
  if (data.length === 0) {
    return (
      <View style={{
        alignItems:"center",
        alignSelf:"center",
        justifyContent:"center",
        marginLeft:20,
        marginVertical:15
      }}>
        <Text style={{color: '#888'}}>No data available</Text>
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
          <Text style={{color: 'black', fontSize: 12}}>
            {item.category}: {item.value}%
          </Text>
        </View>
      ))}
    </View>
  );
};

export default renderLegendComponent;