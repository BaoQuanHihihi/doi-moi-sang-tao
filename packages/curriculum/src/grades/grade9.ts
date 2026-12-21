import type { GradeDef } from '../types'
import { batDangThuc } from './g9/bat-dang-thuc'
import { canThuc } from './g9/can-thuc'
import { cungVaDay } from './g9/cung-va-day'
import { duongTron } from './g9/duong-tron'
import { gocVoiDuongTron } from './g9/goc-voi-duong-tron'
import { hamSoBacHai } from './g9/ham-so-bac-hai'
import { hePhuongTrinh } from './g9/he-phuong-trinh'
import { heThucLuong } from './g9/he-thuc-luong'
import { hinhCau } from './g9/hinh-cau'
import { hinhNon } from './g9/hinh-non'
import { hinhTru } from './g9/hinh-tru'
import { phuongTrinhBacHai } from './g9/phuong-trinh-bac-hai'
import { phuongTrinhQuyVeBacNhat } from './g9/phuong-trinh-quy-ve-bac-nhat'
import { tanSoGhepNhom } from './g9/tan-so-ghep-nhom'
import { xacSuat } from './g9/xac-suat'

/** Toán 9 – thứ tự theo các chương của sách Kết nối tri thức. */
export const GRADE_9: GradeDef = {
  grade: 9,
  topics: [
    hePhuongTrinh,
    phuongTrinhQuyVeBacNhat,
    batDangThuc,
    canThuc,
    heThucLuong,
    cungVaDay,
    duongTron,
    hamSoBacHai,
    phuongTrinhBacHai,
    tanSoGhepNhom,
    xacSuat,
    gocVoiDuongTron,
    hinhTru,
    hinhNon,
    hinhCau,
  ],
}
