export interface PhotosPost {
    id?: number,
    filename: string,
    modulepart: string,
    subdir: string,
    filecontent: string,
    fileencoding: string,
    overwriteifexists: number,
    refUser?: number,
}

export interface PhotosGet {
    refUser?: number,
    filename: string,
    "content-type": string,
    filesize: number,
    content: string // aloha atreto
    encoding: string, 
}