export type PageImageKind = "cover" | "logo";
export const pageImageLimit = (kind:PageImageKind)=>kind==="cover"?200_000:60_000;
export const pageImageDimensions = (kind:PageImageKind)=>kind==="cover"?[1200,630] as const:[256,256] as const;

/** Only the two browser output formats. Reject metadata chunks and malformed lengths. */
export function inspectPageImage(bytes:Uint8Array,kind:PageImageKind):"image/webp"|"image/jpeg"|null {
  if(bytes.length<30||bytes.length>pageImageLimit(kind)) return null;
  const [width,height]=pageImageDimensions(kind);
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const text=(i:number,n:number)=>String.fromCharCode(...bytes.subarray(i,i+n));
  if(text(0,4)==="RIFF"&&text(8,4)==="WEBP"&&v.getUint32(4,true)===bytes.length-8){
    let w=0,h=0,images=0;
    for(let i=12;i+8<=bytes.length;){
      const tag=text(i,4), n=v.getUint32(i+4,true), p=i+8;
      if(p+n>bytes.length) return null;
      if(tag==="VP8 "&&n>10&&bytes[p+3]===0x9d&&bytes[p+4]===1&&bytes[p+5]===0x2a){
        w=v.getUint16(p+6,true)&0x3fff;h=v.getUint16(p+8,true)&0x3fff;images++;
      } else if(tag==="VP8L"&&n>5&&bytes[p]===0x2f){
        const bits=v.getUint32(p+1,true);w=(bits&0x3fff)+1;h=((bits>>>14)&0x3fff)+1;images++;
      } else if(tag==="VP8X"&&n===10){
        if(bytes[p]&0x2e) return null; // ICC, EXIF, XMP, animation
        if(1+v.getUint16(p+4,true)+(bytes[p+6]<<16)!==width||1+v.getUint16(p+7,true)+(bytes[p+9]<<16)!==height) return null;
      } else if(tag!=="ALPH") return null;
      i=p+n+(n%2);
      if(i===bytes.length) return images===1&&w===width&&h===height?"image/webp":null;
    }
  }
  if(v.getUint16(0)===0xffd8&&v.getUint16(bytes.length-2)===0xffd9){
    let w=0,h=0;
    for(let i=2;i+4<bytes.length;){
      if(bytes[i++]!==255) return null;
      while(bytes[i]===255) i++;
      const marker=bytes[i++];if(i+2>bytes.length)return null;
      const n=v.getUint16(i);
      if(n<2||i+n>bytes.length) return null;
      if(marker>=0xe1&&marker<=0xef||marker===0xfe) return null;
      if(marker===0xc0||marker===0xc1||marker===0xc2){if(n<8) return null;h=v.getUint16(i+3);w=v.getUint16(i+5);}
      if(marker===0xda) return n>=6&&i+n+2<bytes.length&&w===width&&h===height?"image/jpeg":null;
      i+=n;
    }
  }
  return null;
}

/**
 * Canvas encoders may add their own ICC colour profile even after pixels are
 * redrawn (Chromium WebP uses VP8X + ICCP). Remove metadata from the encoded
 * copy before the strict server inspection; never relax that inspection.
 */
export function stripCanvasImageMetadata(bytes:Uint8Array):Uint8Array<ArrayBuffer> {
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const text=(i:number,n:number)=>String.fromCharCode(...bytes.subarray(i,i+n));
  const parts:Uint8Array[]=[];
  if(bytes.length>=12&&text(0,4)==="RIFF"&&text(8,4)==="WEBP"&&view.getUint32(4,true)===bytes.length-8){
    parts.push(bytes.slice(0,12));
    let i=12;
    while(i+8<=bytes.length){
      const tag=text(i,4),n=view.getUint32(i+4,true),end=i+8+n+(n%2);
      if(end>bytes.length) throw new Error("photoType");
      if(tag!=="ICCP"&&tag!=="EXIF"&&tag!=="XMP "){
        const chunk=bytes.slice(i,end);
        if(tag==="VP8X"&&n===10)chunk[8]&=~0x2c;
        parts.push(chunk);
      }
      i=end;
    }
    if(i!==bytes.length)throw new Error("photoType");
  }else if(bytes.length>=4&&view.getUint16(0)===0xffd8){
    parts.push(bytes.slice(0,2));
    let i=2;
    while(i+4<=bytes.length){
      const start=i;
      if(bytes[i++]!==255)throw new Error("photoType");
      while(bytes[i]===255)i++;
      const marker=bytes[i++];
      if(i+2>bytes.length)throw new Error("photoType");
      const n=view.getUint16(i);
      if(n<2||i+n>bytes.length)throw new Error("photoType");
      if(marker===0xda){parts.push(bytes.subarray(start));i=bytes.length;break;}
      if(!(marker>=0xe1&&marker<=0xef||marker===0xfe))parts.push(bytes.subarray(start,i+n));
      i+=n;
    }
    if(i!==bytes.length)throw new Error("photoType");
  }else throw new Error("photoType");
  const clean=new Uint8Array(parts.reduce((sum,p)=>sum+p.length,0));
  let offset=0;
  for(const part of parts){clean.set(part,offset);offset+=part.length;}
  if(text(0,4)==="RIFF")new DataView(clean.buffer).setUint32(4,clean.length-8,true);
  return clean;
}
