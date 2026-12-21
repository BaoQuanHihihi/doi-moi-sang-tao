import type { GradeDef } from '../types'
import { bienCoXacSuat } from './g7/bien-co-xac-suat'
import { bieuDoDoanThang } from './g7/bieu-do-doan-thang'
import { bieuDoQuatTron } from './g7/bieu-do-quat-tron'
import { bieuThucDaiSo } from './g7/bieu-thuc-dai-so'
import { daThucMotBien } from './g7/da-thuc-mot-bien'
import { daiLuongTiLe } from './g7/dai-luong-ti-le'
import { duongThangSongSong } from './g7/duong-thang-song-song'
import { goc } from './g7/goc'
import { hinhKhoi } from './g7/hinh-khoi'
import { quanHeTamGiac } from './g7/quan-he-tam-giac'
import { soHuuTi } from './g7/so-huu-ti'
import { soThuc } from './g7/so-thuc'
import { tamGiacBangNhau } from './g7/tam-giac-bang-nhau'
import { tamGiacCan } from './g7/tam-giac-can'
import { tiLeThuc } from './g7/ti-le-thuc'

/** Toán 7 – thứ tự theo các chương của sách Kết nối tri thức. */
export const GRADE_7: GradeDef = {
  grade: 7,
  topics: [
    soHuuTi,
    soThuc,
    goc,
    duongThangSongSong,
    tamGiacBangNhau,
    tamGiacCan,
    bieuDoQuatTron,
    bieuDoDoanThang,
    tiLeThuc,
    daiLuongTiLe,
    bieuThucDaiSo,
    daThucMotBien,
    bienCoXacSuat,
    quanHeTamGiac,
    hinhKhoi,
  ],
}
