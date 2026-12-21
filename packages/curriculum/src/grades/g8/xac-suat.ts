import type { TopicDef } from '../../types'

const r = String.raw

export const xacSuat: TopicDef = {
  slug: 'xac-suat',
  title: 'Mở đầu về tính xác suất của biến cố',
  skills: [
    {
      slug: 'ket-qua-thuan-loi',
      title: 'Liệt kê các kết quả có thể và kết quả thuận lợi cho một biến cố',
      description: r`Liệt kê đầy đủ các kết quả có thể của phép thử và chọn ra các kết quả thuận lợi cho biến cố đã cho.`,
      examplePattern: r`Gieo một con xúc xắc. Liệt kê các kết quả thuận lợi cho biến cố “số chấm xuất hiện là số nguyên tố”.`,
      errors: [
        {
          slug: 'tinh-1-la-so-nguyen-to',
          label: 'Tính cả số 1 là số nguyên tố',
          wrongExample: r`Các kết quả thuận lợi là $1, 2, 3, 5$`,
          tip: r`Số $1$ chỉ có một ước nên không là số nguyên tố: các kết quả thuận lợi là $2, 3, 5$.`,
        },
        {
          slug: 'liet-ke-thieu',
          label: 'Liệt kê thiếu kết quả thuận lợi',
          wrongExample: r`Rút một thẻ trong các thẻ ghi số từ $1$ đến $10$; biến cố “số chia hết cho $3$” có các kết quả thuận lợi $3, 6$`,
          tip: r`Đi lần lượt từ $1$ đến $10$ để không sót: $3, 6, 9$.`,
        },
      ],
    },
    {
      slug: 'xac-suat-ti-so',
      title: 'Tính xác suất bằng tỉ số kết quả thuận lợi và tổng số kết quả',
      description: r`Khi các kết quả có thể đồng khả năng, xác suất của biến cố bằng số kết quả thuận lợi chia cho tổng số kết quả có thể.`,
      examplePattern: r`Hộp có $5$ bi đỏ, $3$ bi xanh, $2$ bi vàng. Lấy ngẫu nhiên một viên. Tính xác suất lấy được viên bi không phải màu đỏ.`,
      errors: [
        {
          slug: 'chia-cho-so-khong-thuan-loi',
          label: 'Chia cho số kết quả không thuận lợi thay vì tổng số kết quả',
          wrongExample: r`Xác suất lấy được bi xanh là $\frac{3}{7}$`,
          tip: r`Mẫu là tổng số kết quả có thể ($10$ viên): xác suất lấy được bi xanh là $\frac{3}{10}$.`,
        },
        {
          slug: 'dem-mau-thay-vi-vien',
          label: 'Đếm theo màu thay vì theo từng viên bi',
          wrongExample: r`Xác suất lấy được bi đỏ là $\frac{1}{3}$ vì có $3$ màu`,
          tip: r`Các màu không đồng khả năng; mỗi viên bi mới đồng khả năng: $\frac{5}{10} = \frac{1}{2}$.`,
        },
      ],
    },
    {
      slug: 'xac-suat-thuc-nghiem',
      title: 'Tính xác suất thực nghiệm của biến cố',
      description: r`Xác suất thực nghiệm bằng số lần biến cố xảy ra chia cho tổng số lần thực hiện phép thử.`,
      examplePattern: r`Gieo một đồng xu $50$ lần thấy mặt sấp xuất hiện $22$ lần. Tính xác suất thực nghiệm của biến cố “xuất hiện mặt sấp”.`,
      errors: [
        {
          slug: 'dung-xac-suat-ly-thuyet',
          label: 'Dùng xác suất lí thuyết thay cho xác suất thực nghiệm',
          wrongExample: r`Xác suất thực nghiệm của biến cố “xuất hiện mặt sấp” là $\frac{1}{2}$`,
          tip: r`Xác suất thực nghiệm tính từ số lần thực tế: $\frac{22}{50} = 0{,}44$.`,
        },
        {
          slug: 'chia-nguoc',
          label: 'Chia tổng số lần thử cho số lần xảy ra',
          wrongExample: r`Xác suất thực nghiệm là $\frac{50}{22}$`,
          tip: r`Số lần xảy ra chia tổng số lần thử, nên kết quả không bao giờ lớn hơn $1$: $\frac{22}{50}$.`,
        },
      ],
    },
    {
      slug: 'uoc-luong',
      title: 'Ước lượng xác suất và số lượng bằng xác suất thực nghiệm',
      description: r`Khi số lần thử đủ lớn, dùng xác suất thực nghiệm để ước lượng xác suất của biến cố và ước lượng số lượng phần tử trong tổng thể.`,
      examplePattern: r`Hộp có $20$ viên bi gồm hai màu. Lấy ngẫu nhiên có hoàn lại $100$ lần, được bi đỏ $35$ lần. Ước lượng số bi đỏ trong hộp.`,
      errors: [
        {
          slug: 'lay-so-lan-lam-so-luong',
          label: 'Lấy số lần xảy ra làm số lượng phần tử',
          wrongExample: r`Hộp có $35$ bi đỏ`,
          tip: r`$35$ là số lần lấy được bi đỏ; xác suất xấp xỉ $0{,}35$ nên số bi đỏ khoảng $0{,}35 \cdot 20 = 7$ viên.`,
        },
        {
          slug: 'khang-dinh-chinh-xac',
          label: 'Khẳng định kết quả ước lượng là chính xác',
          wrongExample: r`Hộp chắc chắn có đúng $7$ bi đỏ`,
          tip: r`Đây chỉ là ước lượng; nói “khoảng $7$ viên”, số lần thử càng lớn thì ước lượng càng đáng tin.`,
        },
      ],
    },
  ],
}
