import type { TopicDef } from '../../types'

const r = String.raw

/**
 * Sách Kết nối tri thức lớp 9 dạy phép thử, không gian mẫu và xác suất cổ điển
 * trong các mô hình đơn giản; chưa có xác suất có điều kiện.
 */
export const xacSuat: TopicDef = {
  slug: 'xac-suat',
  title: 'Phép thử ngẫu nhiên, không gian mẫu và xác suất của biến cố',
  skills: [
    {
      slug: 'khong-gian-mau',
      title: 'Mô tả không gian mẫu của phép thử',
      description: r`Liệt kê đầy đủ các kết quả có thể của phép thử (không gian mẫu) và đếm số phần tử của nó.`,
      examplePattern: r`Gieo hai đồng xu phân biệt. Mô tả không gian mẫu và cho biết có bao nhiêu kết quả có thể.`,
      errors: [
        {
          slug: 'khong-phan-biet-thu-tu',
          label: 'Gộp các kết quả khác thứ tự thành một',
          wrongExample: r`Không gian mẫu có $3$ kết quả: hai sấp, hai ngửa, một sấp một ngửa`,
          tip: r`Phân biệt đồng xu thứ nhất và thứ hai: $\{SS; SN; NS; NN\}$, có $4$ kết quả.`,
        },
        {
          slug: 'nham-bien-co-voi-khong-gian-mau',
          label: 'Nhầm một biến cố với không gian mẫu',
          wrongExample: r`Gieo một con xúc xắc, không gian mẫu là $\{2; 4; 6\}$`,
          tip: r`Không gian mẫu gồm mọi kết quả có thể $\{1; 2; 3; 4; 5; 6\}$; $\{2; 4; 6\}$ chỉ là biến cố “số chấm chẵn”.`,
        },
      ],
    },
    {
      slug: 'phep-thu-hai-buoc',
      title: 'Liệt kê kết quả của phép thử hai bước bằng bảng hoặc sơ đồ cây',
      description: r`Dùng bảng hai chiều hoặc sơ đồ cây để liệt kê kết quả của phép thử gồm hai bước (gieo hai xúc xắc, rút hai lần).`,
      examplePattern: r`Gieo hai con xúc xắc. Có bao nhiêu kết quả có thể? Liệt kê các kết quả có tổng số chấm bằng $7$.`,
      errors: [
        {
          slug: 'cong-thay-vi-nhan',
          label: 'Cộng số kết quả của hai bước thay vì nhân',
          wrongExample: r`Có $6 + 6 = 12$ kết quả có thể`,
          tip: r`Mỗi kết quả của xúc xắc thứ nhất đi với $6$ kết quả của xúc xắc thứ hai: $6 \cdot 6 = 36$ (kẻ bảng $6 \times 6$).`,
        },
        {
          slug: 'thieu-cap-dao',
          label: 'Bỏ sót các cặp đảo thứ tự',
          wrongExample: r`Tổng bằng $7$: $(1; 6)$, $(2; 5)$, $(3; 4)$`,
          tip: r`$(6; 1)$, $(5; 2)$, $(4; 3)$ là các kết quả khác: có $6$ kết quả.`,
        },
      ],
    },
    {
      slug: 'tinh-xac-suat',
      title: 'Tính xác suất của biến cố bằng không gian mẫu đồng khả năng',
      description: r`Với không gian mẫu gồm các kết quả đồng khả năng, xác suất của biến cố bằng số kết quả thuận lợi chia cho số phần tử của không gian mẫu.`,
      examplePattern: r`Gieo hai con xúc xắc cân đối. Tính xác suất của biến cố “tổng số chấm bằng $7$”.`,
      errors: [
        {
          slug: 'mau-khong-dong-kha-nang',
          label: 'Dùng các kết quả không đồng khả năng làm mẫu',
          wrongExample: r`Tổng có thể từ $2$ đến $12$ ($11$ giá trị) nên xác suất là $\frac{1}{11}$`,
          tip: r`Các tổng không đồng khả năng; dùng $36$ kết quả đồng khả năng: $\frac{6}{36} = \frac{1}{6}$.`,
        },
        {
          slug: 'dem-thuan-loi-thieu',
          label: 'Đếm thiếu kết quả thuận lợi',
          wrongExample: r`Xác suất tổng bằng $7$ là $\frac{3}{36}$`,
          tip: r`Đếm cả các cặp đảo thứ tự: có $6$ kết quả thuận lợi, xác suất $\frac{6}{36} = \frac{1}{6}$.`,
        },
      ],
    },
    {
      slug: 'rut-khong-hoan-lai',
      title: 'Tính xác suất khi lấy lần lượt không hoàn lại',
      description: r`Đánh số các vật để phân biệt, lập không gian mẫu khi lấy lần lượt không hoàn lại (lần sau bớt đi một vật) rồi tính xác suất.`,
      examplePattern: r`Hộp có $3$ bi đỏ và $1$ bi xanh. Lấy lần lượt $2$ viên không hoàn lại. Tính xác suất cả hai viên đều màu đỏ.`,
      errors: [
        {
          slug: 'tinh-nhu-co-hoan-lai',
          label: 'Lập không gian mẫu như lấy có hoàn lại',
          wrongExample: r`Không gian mẫu có $4 \cdot 4 = 16$ kết quả`,
          tip: r`Không hoàn lại thì lần thứ hai chỉ còn $3$ viên: $4 \cdot 3 = 12$ kết quả; có $3 \cdot 2 = 6$ kết quả thuận lợi, xác suất $\frac{1}{2}$.`,
        },
        {
          slug: 'khong-phan-biet-bi-cung-mau',
          label: 'Không phân biệt các viên bi cùng màu',
          wrongExample: r`Không gian mẫu là $\{DD; DX; XD\}$ nên xác suất là $\frac{1}{3}$`,
          tip: r`$DD$, $DX$, $XD$ không đồng khả năng; đánh số $D_1, D_2, D_3, X$ rồi liệt kê để có các kết quả đồng khả năng.`,
        },
      ],
    },
  ],
}
