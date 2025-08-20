import { FC, useState } from "react"
import { PermissionsAndroid, Platform, ViewStyle } from "react-native"
import { Button } from "@/components/Button"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import type { AppStackScreenProps } from "@/navigators/AppNavigator"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"
import { launchImageLibrary } from 'react-native-image-picker';
import { navigate } from "@/navigators/navigationUtilities"
interface LoginScreenProps extends AppStackScreenProps<"Login"> { }

export const LoginScreen: FC<LoginScreenProps> = () => {
  const { themed } = useAppTheme()
  const [selectedImage, setSelectedImage] = useState(null);

  const openImagePicker = () => {
    const options = {
      mediaType: 'photo' as const,
      includeBase64: false,
      maxHeight: 2000,
      maxWidth: 2000,
    };

    launchImageLibrary(options, handleResponse);
  };

  const handleResponse = async (response: any) => {

    if (response.error)
      console.log('Image picker error: ', response.error);
    else {
      let imageUri = response.uri || response.assets?.[0]?.uri;
      setSelectedImage(imageUri);
      try {
        navigate('Converter', { itemId: 86, imageUri: imageUri })
      } catch (e) {
        console.log(e)
      }
    }
  };

  return (
    <Screen contentContainerStyle={themed($container)}>
      <Text style={themed($titleStyle)} >Conversor de Imagens</Text>
      <Button textStyle={themed($btnStyle)} onPress={() => openImagePicker()}> Selecionar Arquivo</Button>
    </Screen>

  );
}
const $container: ThemedStyle<ViewStyle> = (theme) => ({
  flex: 1, flexDirection: 'column', justifyContent: 'space-evenly',
  backgroundColor: theme.colors.background, paddingHorizontal: theme.spacing.lg,
})

const $titleStyle: ThemedStyle<ViewStyle> = () => ({
  textAlign: 'center', letterSpacing: 5, fontSize: 30, height: 100, fontWeight: 'bold', textAlignVertical: 'center'
})
const $btnStyle: ThemedStyle<ViewStyle> = () => ({
  textAlign: 'center', height: 50, fontWeight: 'bold', letterSpacing: 2, textAlignVertical: 'center'
})