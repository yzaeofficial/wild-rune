import {Color3,DynamicTexture,Scene,Texture} from "@babylonjs/core";

export function recolorCharacterPixels(
  source:Uint8ClampedArray,
  width:number,
  height:number,
  skin:Color3,
  outfit:Color3
):Uint8ClampedArray{
  const result=new Uint8ClampedArray(source);
  for(let y=0;y<height;y++){
    for(let x=0;x<width;x++){
      const index=(y*width+x)*4;
      const alpha=result[index+3];
      if(alpha===0)continue;
      const red=result[index],green=result[index+1],blue=result[index+2];
      const luminance=(red*0.2126+green*0.7152+blue*0.0722)/255;
      const faceRegion=x<width*0.29&&y<height*0.35;
      const darkClothing=!faceRegion&&red<64&&green<64&&blue<64&&luminance<0.22;
      if(darkClothing){
        const shade=0.48+Math.min(0.22,luminance*1.1);
        result[index]=Math.round(outfit.r*255*shade);
        result[index+1]=Math.round(outfit.g*255*shade);
        result[index+2]=Math.round(outfit.b*255*shade);
      }else if(red>green*1.04&&green>blue*1.02&&luminance>0.18){
        result[index]=Math.min(255,Math.round(red*skin.r));
        result[index+1]=Math.min(255,Math.round(green*skin.g));
        result[index+2]=Math.min(255,Math.round(blue*skin.b));
      }
    }
  }
  return result;
}

export function createCharacterAppearanceTexture(
  scene:Scene,
  sourceImage:HTMLImageElement,
  skin:Color3,
  outfit:Color3
):DynamicTexture{
  const width=sourceImage.naturalWidth,height=sourceImage.naturalHeight;
  if(width<1||height<1)throw new Error("Character base-color texture has no image dimensions.");
  const canvas=document.createElement("canvas");
  canvas.width=width;canvas.height=height;
  const context=canvas.getContext("2d",{willReadFrequently:true});
  if(!context)throw new Error("Canvas 2D context is unavailable for character appearance.");
  context.drawImage(sourceImage,0,0,width,height);
  const pixels=context.getImageData(0,0,width,height);
  pixels.data.set(recolorCharacterPixels(pixels.data,width,height,skin,outfit));
  context.putImageData(pixels,0,0);
  const texture=new DynamicTexture("WILDRUNE_CHARACTER_APPEARANCE",canvas,scene,false,Texture.TRILINEAR_SAMPLINGMODE);
  texture.hasAlpha=true;
  texture.wrapU=Texture.CLAMP_ADDRESSMODE;
  texture.wrapV=Texture.CLAMP_ADDRESSMODE;
  texture.update(false);
  return texture;
}
