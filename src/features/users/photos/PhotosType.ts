export interface PhotosPost {
    filename: string,
    modulepart: string,
    subdir: string,
    filecontent: string,
    fileencoding: string,
    overwriteifexists: boolean,
}

export interface PhotosGet {
    filename: string,
    "content-type": string,
    filesize: number,
    content: string // aloha atreto
    encoding: string, 
}