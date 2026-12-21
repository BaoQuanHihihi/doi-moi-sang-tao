import type { GradeDef } from '../types'
import { doiXung } from './g6/doi-xung'
import { duLieu } from './g6/du-lieu'
import { hinhHocCoBan } from './g6/hinh-hoc-co-ban'
import { hinhPhang } from './g6/hinh-phang'
import { luyThua } from './g6/luy-thua'
import { phanSo } from './g6/phan-so'
import { soNguyen } from './g6/so-nguyen'
import { soThapPhan } from './g6/so-thap-phan'
import { soTuNhien } from './g6/so-tu-nhien'
import { tapHop } from './g6/tap-hop'
import { tinhChiaHet } from './g6/tinh-chia-het'
import { xacSuatThucNghiem } from './g6/xac-suat-thuc-nghiem'

/** Toán 6 – thứ tự theo các chương của sách Kết nối tri thức. */
export const GRADE_6: GradeDef = {
  grade: 6,
  topics: [
    tapHop,
    soTuNhien,
    luyThua,
    tinhChiaHet,
    soNguyen,
    hinhPhang,
    doiXung,
    phanSo,
    soThapPhan,
    hinhHocCoBan,
    duLieu,
    xacSuatThucNghiem,
  ],
}
