import type { TopicDef } from '../../types'

const r = String.raw

/** Lớp 6 chỉ dùng xác suất thực nghiệm; xác suất lí thuyết (tỉ số kết quả thuận lợi) học ở lớp 8. */
export const xacSuatThucNghiem: TopicDef = {
  slug: 'xac-suat-thuc-nghiem',
  title: 'Kết quả có thể, sự kiện và xác suất thực nghiệm',
  skills: [
    {
      slug: 'liet-ke-ket-qua',
      title: 'Liệt kê các kết quả có thể của trò chơi, thí nghiệm',
      description: r`Liệt kê đầy đủ các kết quả có thể khi tung đồng xu, gieo xúc xắc, rút thẻ, lấy bóng.`,
      examplePattern: r`Rút ngẫu nhiên một thẻ từ hộp có các thẻ ghi số $1; 2; 3; 4; 5$. Liệt kê các kết quả có thể.`,
      errors: [
        {
          slug: 'liet-ke-thieu',
          label: 'Liệt kê thiếu kết quả',
          wrongExample: r`Các kết quả có thể là $1; 2; 3; 4$`,
          tip: r`Đếm số thẻ trong hộp rồi so với số kết quả đã liệt kê: $5$ thẻ thì phải có $5$ kết quả.`,
        },
        {
          slug: 'liet-ke-su-kien',
          label: 'Liệt kê sự kiện thay cho từng kết quả',
          wrongExample: r`Gieo xúc xắc, các kết quả có thể là “chẵn” và “lẻ” (thay vì $1; 2; \ldots; 6$)`,
          tip: r`Kết quả là từng mặt cụ thể $1; 2; \ldots; 6$; “chẵn” là một sự kiện gồm nhiều kết quả.`,
        },
      ],
    },
    {
      slug: 'su-kien-xay-ra',
      title: 'Xác định một sự kiện có xảy ra hay không',
      description: r`Với một kết quả cụ thể, xác định sự kiện đã cho có xảy ra không; nhận ra sự kiện có thể xảy ra và sự kiện không thể xảy ra.`,
      examplePattern: r`Gieo một con xúc xắc được mặt $4$ chấm. Sự kiện “số chấm là số nguyên tố” có xảy ra không?`,
      errors: [
        {
          slug: 'kiem-tra-sai-dieu-kien',
          label: 'Kiểm tra sai điều kiện của sự kiện với kết quả',
          wrongExample: r`Mặt $1$ chấm xuất hiện nên sự kiện “số chấm là số nguyên tố” xảy ra`,
          tip: r`Kiểm tra lại định nghĩa: $1$ không phải số nguyên tố, nên sự kiện không xảy ra.`,
        },
        {
          slug: 'co-the-la-chac-chan',
          label: 'Cho rằng sự kiện có thể xảy ra là luôn xảy ra',
          wrongExample: r`Tung đồng xu $1$ lần thì chắc chắn được mặt sấp`,
          tip: r`Mỗi lần tung có thể ra sấp hoặc ngửa; sự kiện “mặt sấp” chỉ có thể xảy ra chứ không luôn xảy ra.`,
        },
      ],
    },
    {
      slug: 'tinh-xac-suat-thuc-nghiem',
      title: 'Tính xác suất thực nghiệm của một sự kiện',
      description: r`Xác suất thực nghiệm bằng số lần sự kiện xảy ra chia cho tổng số lần thực hiện hoạt động.`,
      examplePattern: r`Tung một đồng xu $50$ lần thấy $22$ lần mặt sấp. Tính xác suất thực nghiệm của sự kiện “mặt sấp”.`,
      errors: [
        {
          slug: 'chia-nguoc',
          label: 'Lấy tổng số lần chia cho số lần sự kiện xảy ra',
          wrongExample: r`Xác suất thực nghiệm là $\frac{50}{22}$`,
          tip: r`Xác suất thực nghiệm không vượt quá $1$: lấy số lần xảy ra chia tổng số lần, $\frac{22}{50} = \frac{11}{25}$.`,
        },
        {
          slug: 'dung-ket-qua-ly-thuyet',
          label: 'Dùng con số “một nửa” thay cho số liệu thực nghiệm',
          wrongExample: r`Xác suất thực nghiệm của mặt sấp là $\frac{1}{2}$ vì đồng xu có hai mặt`,
          tip: r`Xác suất thực nghiệm tính từ kết quả thật của các lần tung: $\frac{22}{50}$, không đoán theo số mặt.`,
        },
      ],
    },
    {
      slug: 'xac-suat-tu-bang',
      title: 'Tính xác suất thực nghiệm từ bảng hoặc biểu đồ kết quả',
      description: r`Đọc bảng kiểm đếm hoặc biểu đồ kết quả thí nghiệm, gộp các kết quả thuộc sự kiện rồi tính xác suất thực nghiệm.`,
      examplePattern: r`Lấy bóng $40$ lần (có hoàn lại) được: xanh $12$ lần, đỏ $16$ lần, vàng $12$ lần. Tính xác suất thực nghiệm của sự kiện “không lấy được bóng đỏ”.`,
      errors: [
        {
          slug: 'chi-lay-mot-ket-qua',
          label: 'Chỉ lấy một kết quả khi sự kiện gồm nhiều kết quả',
          wrongExample: r`Xác suất thực nghiệm của “không lấy được bóng đỏ” là $\frac{12}{40}$`,
          tip: r`“Không đỏ” gồm cả xanh và vàng: $12 + 12 = 24$ lần, nên xác suất là $\frac{24}{40} = \frac{3}{5}$.`,
        },
        {
          slug: 'mau-la-so-loai',
          label: 'Lấy số loại kết quả làm mẫu thay cho tổng số lần thực hiện',
          wrongExample: r`Xác suất thực nghiệm lấy được bóng xanh là $\frac{12}{3} = 4$`,
          tip: r`Mẫu là tổng số lần lấy bóng ($40$), không phải số màu ($3$): $\frac{12}{40} = \frac{3}{10}$.`,
        },
      ],
    },
  ],
}
