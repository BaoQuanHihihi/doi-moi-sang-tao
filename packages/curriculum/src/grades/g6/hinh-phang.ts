import type { TopicDef } from '../../types'

const r = String.raw

/** Chương “Một số hình phẳng trong thực tiễn” học trước số thập phân: ví dụ chỉ dùng số tự nhiên. */
export const hinhPhang: TopicDef = {
  slug: 'hinh-phang',
  title: 'Hình phẳng trong thực tiễn: tam giác đều, hình vuông, lục giác đều và các tứ giác',
  skills: [
    {
      slug: 'nhan-biet-hinh-deu',
      title: 'Nêu đặc điểm của tam giác đều, hình vuông, lục giác đều',
      description: r`Nêu đặc điểm về cạnh, góc, đường chéo của tam giác đều, hình vuông, lục giác đều.`,
      examplePattern: r`Lục giác đều $ABCDEF$ có những đường chéo chính nào? Các đường chéo chính có bằng nhau không?`,
      errors: [
        {
          slug: 'moi-duong-cheo-bang-nhau',
          label: 'Cho rằng mọi đường chéo của lục giác đều bằng nhau',
          wrongExample: r`Lục giác đều $ABCDEF$ có $AC = AD$`,
          tip: r`Chỉ ba đường chéo chính $AD$, $BE$, $CF$ bằng nhau; cho em đo thử $AC$ và $AD$ trên hình.`,
        },
        {
          slug: 'bon-canh-bang-la-hinh-vuong',
          label: 'Cho rằng tứ giác có bốn cạnh bằng nhau là hình vuông',
          wrongExample: r`$ABCD$ có $AB = BC = CD = DA$ nên là hình vuông`,
          tip: r`Bốn cạnh bằng nhau mới là hình thoi; hình vuông cần thêm bốn góc vuông.`,
        },
      ],
    },
    {
      slug: 'nhan-biet-tu-giac',
      title: 'Nêu đặc điểm của hình chữ nhật, hình thoi, hình bình hành, hình thang cân',
      description: r`Nêu đặc điểm về cạnh, góc, đường chéo của hình chữ nhật, hình thoi, hình bình hành, hình thang cân.`,
      examplePattern: r`Hình nào có hai đường chéo vuông góc với nhau: hình chữ nhật, hình thoi hay hình thang cân?`,
      errors: [
        {
          slug: 'cheo-hcn-vuong-goc',
          label: 'Cho rằng hai đường chéo của hình chữ nhật vuông góc',
          wrongExample: r`Hình chữ nhật $ABCD$ có $AC \perp BD$`,
          tip: r`Đường chéo hình chữ nhật bằng nhau; vuông góc là đặc điểm của đường chéo hình thoi. Cho em kiểm bằng ê-ke.`,
        },
        {
          slug: 'thang-can-hai-day-bang-nhau',
          label: 'Nhầm hai đáy với hai cạnh bên của hình thang cân',
          wrongExample: r`Hình thang cân $ABCD$ ($AB \parallel CD$) có $AB = CD$`,
          tip: r`Hình thang cân có hai cạnh bên bằng nhau ($AD = BC$); hai đáy song song nhưng thường không bằng nhau.`,
        },
        {
          slug: 'hbh-goc-ke-bang-nhau',
          label: 'Nhầm cặp góc bằng nhau trong hình bình hành',
          wrongExample: r`Hình bình hành $ABCD$ có $\widehat{A} = \widehat{B}$`,
          tip: r`Hình bình hành có các góc đối bằng nhau: $\widehat{A} = \widehat{C}$, $\widehat{B} = \widehat{D}$.`,
        },
      ],
    },
    {
      slug: 'chu-vi',
      title: 'Tính chu vi hình vuông, hình chữ nhật, hình thoi, hình bình hành, hình thang',
      description: r`Tính chu vi bằng tổng độ dài các cạnh; dùng công thức cho hình vuông, hình chữ nhật, hình thoi.`,
      examplePattern: r`Tính chu vi hình chữ nhật có chiều dài $12$ cm và chiều rộng $8$ cm.`,
      errors: [
        {
          slug: 'chi-cong-hai-canh',
          label: 'Chỉ cộng chiều dài với chiều rộng',
          wrongExample: r`$C = 12 + 8 = 20$ cm`,
          tip: r`Chu vi là độ dài đi một vòng quanh hình: $2 \cdot (12 + 8) = 40$ cm; cho em chỉ tay đi hết bốn cạnh.`,
        },
        {
          slug: 'nham-chu-vi-dien-tich',
          label: 'Nhầm công thức chu vi với diện tích',
          wrongExample: r`$C = 12 \cdot 8 = 96$ cm`,
          tip: r`Chu vi đo bằng cm, diện tích đo bằng cm$^2$; hỏi em đơn vị trước khi chọn công thức.`,
        },
      ],
    },
    {
      slug: 'dien-tich-hbh-hinh-thoi',
      title: 'Tính diện tích hình bình hành, hình thoi',
      description: r`Diện tích hình bình hành bằng cạnh đáy nhân chiều cao tương ứng; diện tích hình thoi bằng nửa tích hai đường chéo.`,
      examplePattern: r`Hình thoi có hai đường chéo dài $6$ cm và $10$ cm. Tính diện tích hình thoi.`,
      errors: [
        {
          slug: 'thoi-quen-chia-doi',
          label: 'Quên chia đôi tích hai đường chéo của hình thoi',
          wrongExample: r`$S = 6 \cdot 10 = 60$ cm$^2$`,
          tip: r`Hình thoi chỉ bằng nửa hình chữ nhật có hai cạnh là hai đường chéo: $S = \frac{6 \cdot 10}{2} = 30$ cm$^2$.`,
        },
        {
          slug: 'hbh-nhan-hai-canh',
          label: 'Nhân hai cạnh kề thay vì cạnh đáy với chiều cao',
          wrongExample: r`Hình bình hành có hai cạnh $8$ cm và $5$ cm nên $S = 8 \cdot 5 = 40$ cm$^2$`,
          tip: r`Diện tích là đáy nhân chiều cao (đoạn vuông góc với đáy), không phải cạnh bên; đánh dấu góc vuông trên hình.`,
        },
      ],
    },
    {
      slug: 'dien-tich-hinh-thang',
      title: 'Tính diện tích hình thang',
      description: r`Diện tích hình thang bằng tổng hai đáy nhân chiều cao rồi chia đôi: $S = \frac{(a + b) \cdot h}{2}$.`,
      examplePattern: r`Tính diện tích hình thang có hai đáy $8$ m, $12$ m và chiều cao $5$ m.`,
      errors: [
        {
          slug: 'quen-chia-hai',
          label: 'Quên chia cho 2',
          wrongExample: r`$S = (8 + 12) \cdot 5 = 100$ m$^2$`,
          tip: r`Ghép hai hình thang giống nhau được một hình bình hành, nên phải chia đôi: $S = 50$ m$^2$.`,
        },
        {
          slug: 'nhan-hai-day',
          label: 'Nhân hai đáy thay vì cộng',
          wrongExample: r`$S = \frac{8 \cdot 12 \cdot 5}{2} = 240$ m$^2$`,
          tip: r`Cộng hai đáy trước rồi mới nhân chiều cao: $S = \frac{(8 + 12) \cdot 5}{2}$.`,
        },
      ],
    },
    {
      slug: 'bai-toan-thuc-te',
      title: 'Giải bài toán thực tế về chu vi và diện tích',
      description: r`Tính chu vi, diện tích trong tình huống thực tế (lát nền, rào vườn, trồng cỏ), đổi đơn vị và tính chi phí.`,
      examplePattern: r`Nền nhà hình chữ nhật dài $6$ m, rộng $4$ m được lát gạch vuông cạnh $40$ cm. Cần bao nhiêu viên gạch?`,
      errors: [
        {
          slug: 'khong-doi-don-vi',
          label: 'Không đổi về cùng đơn vị trước khi tính',
          wrongExample: r`Số viên gạch: $(6 \cdot 4) : (40 \cdot 40)$`,
          tip: r`Đổi cùng đơn vị cm: nền $600 \cdot 400 = 240\,000$ cm$^2$, mỗi viên $40 \cdot 40 = 1\,600$ cm$^2$, cần $150$ viên.`,
        },
        {
          slug: 'doi-don-vi-dien-tich',
          label: 'Đổi đơn vị diện tích như đơn vị độ dài',
          wrongExample: r`$1$ m$^2 = 100$ cm$^2$`,
          tip: r`Mỗi cạnh $1$ m $= 100$ cm nên $1$ m$^2 = 100 \cdot 100 = 10\,000$ cm$^2$.`,
        },
      ],
    },
  ],
}
