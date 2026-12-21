import type { GradeDef } from '../types'
import { daThuc } from './g8/da-thuc'
import { dinhLyThales } from './g8/dinh-ly-thales'
import { duLieu } from './g8/du-lieu'
import { hamSoBacNhat } from './g8/ham-so-bac-nhat'
import { hangDangThuc } from './g8/hang-dang-thuc'
import { hinhChopDeu } from './g8/hinh-chop-deu'
import { phanThuc } from './g8/phan-thuc'
import { phanTichNhanTu } from './g8/phan-tich-nhan-tu'
import { phuongTrinhBacNhat } from './g8/phuong-trinh-bac-nhat'
import { pythagore } from './g8/pythagore'
import { tamGiacDongDang } from './g8/tam-giac-dong-dang'
import { tuGiac } from './g8/tu-giac'
import { xacSuat } from './g8/xac-suat'

/** Toán 8 – thứ tự theo các chương của sách Kết nối tri thức. */
export const GRADE_8: GradeDef = {
  grade: 8,
  topics: [
    daThuc,
    hangDangThuc,
    phanTichNhanTu,
    tuGiac,
    dinhLyThales,
    duLieu,
    phanThuc,
    phuongTrinhBacNhat,
    hamSoBacNhat,
    xacSuat,
    tamGiacDongDang,
    pythagore,
    hinhChopDeu,
  ],
}
