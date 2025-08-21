import { FC, useState } from "react"
import { Alert, Linking, TextStyle, View, ViewStyle } from "react-native"
import type { AppStackScreenProps } from "@/navigators/AppNavigator"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import { ThemedStyle } from "@/theme/types"
import { Button } from "@/components/Button"
import { useAppTheme } from "@/theme/context"
import { Image } from "react-native"
import { Checkbox } from "@/components/Toggle/Checkbox"
import ImageResizer from '@bam.tech/react-native-image-resizer';

import type { ResizeFormat, ResizeMode, Response, } from '@bam.tech/react-native-image-resizer';
var RNFS = require('react-native-fs');
interface ConverterScreenProps extends AppStackScreenProps<"Converter"> { }

export const ConverterScreen: FC<ConverterScreenProps> = ({ route }) => {
  const { themed } = useAppTheme()
  const [selectedMode] = useState<ResizeMode>('contain');
  const { imageUri } = route.params;
  const [onlyScaleDown] = useState(false);
  const [sizeTarget] = useState(800);
  const [resizedImage, setResizedImage] = useState<null | Response>();

  const [selectedFormat, setSelectedFormat] = useState<string | null>(null)

  const [scaleImage, setScaleImage] = useState('')
  let typeImage: ResizeFormat;

  const exportarTeste = async () => {
    setResizedImage(null);

    if (!imageUri)
      Alert.alert("Favor selecione o novo tipo da imagem!")
    
    if (selectedFormat == 'png')
      typeImage = 'PNG'
    else if (selectedFormat == 'jpg')
      typeImage = 'JPEG'
    else if (selectedFormat == 'webp')
      typeImage = 'WEBP'
    else {
      alert("Favor escolha um formato para a imagem !")
      return
    }
    try {

      let result = await ImageResizer.createResizedImage(
        imageUri,
        sizeTarget,
        sizeTarget,
        typeImage,
        100,
        0,
        undefined,
        false,
        {
          mode: selectedMode,
          onlyScaleDown,
        }
      );

      setResizedImage(result);
      exportResizedImage(result)
    } catch (error) {
      Alert.alert('Unable to resize the photo');
    }
  };
  //retorna o que vem dps do .
  function getImageType(path: string) {

    getPixelsImage(path)
    return path.split('.').pop()?.toLowerCase();
  }

  function getPixelsImage(path: string) {

    Image.getSize(path, (width, height) => {
      setScaleImage(`${width} por ${height}`)
    }, (error) => {
      Alert.alert("Erro ao carregar a imagem, favor tente novamente!")
      console.log("Erro ao carregar imagem", error)
    });
  }

  async function exportResizedImage(resizedImage: any) {
    try {
      if (!resizedImage?.path) {
        Alert.alert("Arquivo de imagem não encontrado!");
        return;
      }

      // Remove file:// caso exista
      const sourcePath = resizedImage.path.startsWith("file://")
        ? resizedImage.path.replace("file://", "")
        : resizedImage.path;

      const destPath = `${RNFS.DownloadDirectoryPath}/${resizedImage.name || 'minhaImagem.png'}`;

      // Copiar arquivo
      await RNFS.copyFile(sourcePath, destPath);

      Alert.alert(
        "Novo arquivo Salvo",
        "O Arquivo foi salvo na pasta downloads, deseja abrir a pasta ?",
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Abrir",
            onPress: () => {
              // Isso abre o app de downloads do Android
              Linking.openURL("content://com.android.providers.downloads.documents/root/downloads")
                .catch(err => console.error("Erro ao abrir downloads:", err));
            }
          }
        ]
      );
    } catch (err) {
      console.error('Erro ao exportar arquivo:', err);
    }
  }

  return (
    <Screen contentContainerStyle={themed($container)}>
      <View style={themed($viewTitleImage)}>

        <Text style={themed([$titleText, $titleStyle])} >Conversor</Text>
        <Image source={{ uri: imageUri }} style={{ width: 300, height: 250, }} resizeMode="contain" />
        <Text style={themed($formatStyle)}>Formato Atual: <Text style={{ fontWeight: 'bold' }}>{getImageType(imageUri)}</Text></Text>
        <Text style={themed($formatStyle)}>Tamanho Atual: <Text style={{ fontWeight: 'bold' }}>{scaleImage}</Text></Text>

      </View>

      <View style={themed($viewResto)}>

        <Text style={themed($convertTitle)}>Formatos disponíveis:</Text>
        <View style={{ flexDirection: 'row', padding: 5 }}>

          <View style={{ paddingRight: 5, paddingBottom: 5, flexDirection: 'column' }}>
            {getImageType(imageUri) != 'png' ? <Checkbox value={selectedFormat === "png"} onValueChange={() => setSelectedFormat("png")} containerStyle={{ paddingTop: 10, paddingBottom: 10 }} ></Checkbox> : ''}
            {getImageType(imageUri) != 'jpg' ? <Checkbox value={selectedFormat === 'jpg'} onValueChange={() => setSelectedFormat("jpg")} containerStyle={{ paddingTop: 10, paddingBottom: 10 }} ></Checkbox> : ''}
            {getImageType(imageUri) != 'webp' ? <Checkbox value={selectedFormat === 'webp'} onValueChange={() => setSelectedFormat("webp")} containerStyle={{ paddingTop: 10, paddingBottom: 10 }} ></Checkbox> : ''}
          </View>

          <View>
            {getImageType(imageUri) != 'png' ? <Text style={{ paddingTop: 10, paddingBottom: 10 }}>PNG</Text> : ''}
            {getImageType(imageUri) != 'jpg' ? <Text style={{ paddingTop: 10, paddingBottom: 10 }}>JPEG</Text> : ''}
            {getImageType(imageUri) != 'webp' ? <Text style={{ paddingTop: 10, paddingBottom: 10 }}>WEBP</Text> : ''}

          </View>
        </View>
        <Button style={themed($btnStyle)} onPress={() => exportarTeste()} >Converter</Button>
      </View>
    </Screen>
  );
}
const $container: ThemedStyle<ViewStyle> = (theme) => ({
  flex: 1, flexDirection: 'column', justifyContent: 'center',
  alignItems: 'center', backgroundColor: theme.colors.background,
  paddingHorizontal: theme.spacing.sm,
})
const $viewTitleImage: ThemedStyle<ViewStyle> = () => ({
  marginTop: 100, justifyContent: 'center', alignItems: 'center',
})
const $viewResto: ThemedStyle<ViewStyle> = () => ({
  width: '90%', justifyContent: 'center', alignItems: 'center'
})
const $titleText: ThemedStyle<ViewStyle> = () => ({
  textAlign: 'center', fontSize: 30, height: 100
})
const $titleStyle: ThemedStyle<TextStyle> = () => ({
  letterSpacing: 5, fontWeight: 'bold', textAlignVertical: 'center'
})
const $formatStyle: ThemedStyle<TextStyle> = () => ({
  padding: 2, letterSpacing: 1, margin: 0, fontSize: 15, fontWeight: '600'
})
const $convertTitle: ThemedStyle<TextStyle> = () => ({
  textAlign: 'center', fontSize: 20, padding: 5, letterSpacing: 1,
  fontWeight: 'bold'
})
const $btnStyle: ThemedStyle<ViewStyle> = () => ({
  width: 300
})