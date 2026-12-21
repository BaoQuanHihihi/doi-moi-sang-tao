import type { TopicDef } from '../../types'

const r = String.raw

export const phanSo: TopicDef = {
  slug: 'phan-so',
  title: 'Phân số',
  skills: [
    {
      slug: 'phan-so-bang-nhau',
      title: 'Rút gọn phân số và nhận biết hai phân số bằng nhau',
      description: r`Dùng tính chất cơ bản để rút gọn về phân số tối giản; nhận biết $\frac{a}{b} = \frac{c}{d}$ khi $a \cdot d = b \cdot c$ và tìm số chưa biết.`,
      examplePattern: r`Rút gọn $\frac{-36}{48}$ về phân số tối giản; tìm $x$, biết $\frac{x}{6} = \frac{-10}{15}$.`,
      errors: [
        {
          slug: 'rut-gon-chua-toi-gian',
          label: 'Rút gọn chưa đến phân số tối giản',
          wrongExample: r`$\frac{-36}{48} = \frac{-18}{24}$`,
          tip: r`Chia cả tử và mẫu cho ƯCLN$(36, 48) = 12$: $\frac{-36}{48} = \frac{-3}{4}$.`,
        },
        {
          slug: 'gach-so-hang',
          label: 'Rút gọn bằng cách gạch các số hạng giống nhau ở tử và mẫu',
          wrongExample: r`$\frac{3 + 5}{3 + 7} = \frac{5}{7}$`,
          tip: r`Chỉ được chia tử và mẫu cho cùng một thừa số chung; tính tử, mẫu trước: $\frac{8}{10} = \frac{4}{5}$.`,
        },
        {
          slug: 'nhan-cheo-sai',
          label: 'Nhân chéo sai khi tìm số chưa biết',
          wrongExample: r`$\frac{x}{6} = \frac{-10}{15} \Rightarrow x = \frac{6 \cdot 15}{-10}$`,
          tip: r`Từ $x \cdot 15 = 6 \cdot (-10)$ suy ra $x = \frac{6 \cdot (-10)}{15} = -4$.`,
        },
      ],
    },
    {
      slug: 'so-sanh-phan-so',
      title: 'So sánh hai phân số',
      description: r`So sánh hai phân số cùng mẫu hoặc khác mẫu bằng cách đưa về mẫu dương rồi quy đồng; so sánh với $0$ và với $1$.`,
      examplePattern: r`So sánh $\frac{-3}{4}$ và $\frac{-5}{6}$.`,
      errors: [
        {
          slug: 'so-sanh-khi-mau-am',
          label: 'So sánh tử số khi mẫu còn âm',
          wrongExample: r`$\frac{3}{-4} > \frac{1}{-4}$ vì $3 > 1$`,
          tip: r`Đưa về mẫu dương trước: $\frac{3}{-4} = \frac{-3}{4}$ và $\frac{1}{-4} = \frac{-1}{4}$, nên $\frac{3}{-4} < \frac{1}{-4}$.`,
        },
        {
          slug: 'so-tu-khi-khac-mau',
          label: 'So sánh tử với tử khi hai phân số khác mẫu',
          wrongExample: r`$\frac{2}{3} < \frac{3}{5}$ vì $2 < 3$`,
          tip: r`Khác mẫu phải quy đồng: $\frac{10}{15} > \frac{9}{15}$, nên $\frac{2}{3} > \frac{3}{5}$.`,
        },
        {
          slug: 'so-sanh-phan-so-am',
          label: 'So sánh hai phân số âm như hai phân số dương',
          wrongExample: r`$\frac{-5}{6} > \frac{-3}{4}$ vì $\frac{5}{6} > \frac{3}{4}$`,
          tip: r`Quy đồng rồi so như số nguyên âm: $\frac{-10}{12} < \frac{-9}{12}$.`,
        },
      ],
    },
    {
      slug: 'hon-so',
      title: 'Đổi hỗn số dương sang phân số và ngược lại',
      description: r`Viết hỗn số dương dưới dạng phân số và viết phân số lớn hơn $1$ dưới dạng hỗn số.`,
      examplePattern: r`Viết $2\frac{3}{5}$ dưới dạng phân số; viết $\frac{17}{4}$ dưới dạng hỗn số.`,
      errors: [
        {
          slug: 'hieu-hon-so-la-tich',
          label: 'Hiểu hỗn số là tích của phần nguyên và phân số',
          wrongExample: r`$2\frac{3}{5} = 2 \cdot \frac{3}{5} = \frac{6}{5}$`,
          tip: r`Hỗn số là tổng: $2\frac{3}{5} = 2 + \frac{3}{5} = \frac{13}{5}$.`,
        },
        {
          slug: 'cong-phan-nguyen-vao-tu',
          label: 'Cộng thẳng phần nguyên vào tử số',
          wrongExample: r`$2\frac{3}{5} = \frac{2 + 3}{5} = \frac{5}{5}$`,
          tip: r`Phần nguyên phải nhân với mẫu trước: tử số là $2 \cdot 5 + 3 = 13$.`,
        },
      ],
    },
    {
      slug: 'cong-tru-phan-so',
      title: 'Cộng, trừ phân số',
      description: r`Cộng, trừ hai phân số cùng mẫu, khác mẫu (quy đồng); chuyển phép trừ thành cộng với số đối.`,
      examplePattern: r`Tính $\frac{-5}{6} + \frac{3}{4}$; $\frac{2}{3} - \frac{-1}{5}$.`,
      errors: [
        {
          slug: 'cong-tu-cong-mau',
          label: 'Cộng tử với tử, mẫu với mẫu',
          wrongExample: r`$\frac{1}{2} + \frac{1}{3} = \frac{2}{5}$`,
          tip: r`Nửa cái bánh thêm một phần ba cái bánh không thể ít hơn nửa cái; quy đồng: $\frac{3}{6} + \frac{2}{6} = \frac{5}{6}$.`,
        },
        {
          slug: 'quy-dong-quen-nhan-tu',
          label: 'Quy đồng mẫu nhưng quên nhân tử số',
          wrongExample: r`$\frac{-5}{6} + \frac{3}{4} = \frac{-5}{12} + \frac{3}{12}$`,
          tip: r`Nhân cả tử và mẫu với cùng thừa số phụ: $\frac{-10}{12} + \frac{9}{12} = \frac{-1}{12}$.`,
        },
        {
          slug: 'tru-phan-so-am',
          label: 'Trừ phân số âm mà không đổi dấu',
          wrongExample: r`$\frac{2}{3} - \frac{-1}{5} = \frac{2}{3} - \frac{1}{5}$`,
          tip: r`Trừ một số là cộng với số đối của nó: $\frac{2}{3} + \frac{1}{5} = \frac{13}{15}$.`,
        },
      ],
    },
    {
      slug: 'nhan-chia-phan-so',
      title: 'Nhân, chia phân số',
      description: r`Nhân tử với tử, mẫu với mẫu; chia cho một phân số là nhân với phân số nghịch đảo của nó.`,
      examplePattern: r`Tính $\frac{-4}{9} \cdot \frac{3}{8}$; $\frac{5}{6} : \frac{-10}{3}$.`,
      errors: [
        {
          slug: 'chia-khong-nghich-dao',
          label: 'Quên đảo ngược phân số chia',
          wrongExample: r`$\frac{5}{6} : \frac{-10}{3} = \frac{5}{6} \cdot \frac{-10}{3}$`,
          tip: r`Giữ phân số đầu, đổi chia thành nhân, đảo ngược phân số sau: $\frac{5}{6} \cdot \frac{3}{-10} = \frac{-1}{4}$.`,
        },
        {
          slug: 'quy-dong-khi-nhan',
          label: 'Quy đồng mẫu khi nhân rồi nhân sai',
          wrongExample: r`$\frac{2}{3} \cdot \frac{1}{4} = \frac{8}{12} \cdot \frac{3}{12} = \frac{24}{12}$`,
          tip: r`Phép nhân không cần quy đồng: $\frac{2 \cdot 1}{3 \cdot 4} = \frac{2}{12} = \frac{1}{6}$.`,
        },
        {
          slug: 'nhan-so-nguyen-ca-tu-mau',
          label: 'Nhân số nguyên với cả tử và mẫu',
          wrongExample: r`$3 \cdot \frac{2}{7} = \frac{6}{21}$`,
          tip: r`Số nguyên chỉ nhân với tử: viết $3 = \frac{3}{1}$ để thấy $3 \cdot \frac{2}{7} = \frac{6}{7}$.`,
        },
      ],
    },
    {
      slug: 'tinh-gia-tri-bieu-thuc',
      title: 'Tính giá trị biểu thức với phân số',
      description: r`Thực hiện dãy phép tính với phân số theo đúng thứ tự; dùng tính chất phân phối để tính nhanh.`,
      examplePattern: r`Tính nhanh $\frac{5}{7} \cdot \frac{2}{11} + \frac{5}{7} \cdot \frac{9}{11}$.`,
      errors: [
        {
          slug: 'cong-truoc-nhan',
          label: 'Cộng trước rồi mới nhân',
          wrongExample: r`$\frac{1}{2} + \frac{1}{2} \cdot \frac{2}{3} = 1 \cdot \frac{2}{3} = \frac{2}{3}$`,
          tip: r`Nhân trước, cộng sau: $\frac{1}{2} + \frac{1}{3} = \frac{5}{6}$.`,
        },
        {
          slug: 'dat-thua-so-chung-sai',
          label: 'Đặt thừa số chung nhưng biến tổng còn lại thành tích',
          wrongExample: r`$\frac{5}{7} \cdot \frac{2}{11} + \frac{5}{7} \cdot \frac{9}{11} = \frac{5}{7} \cdot \frac{2}{11} \cdot \frac{9}{11}$`,
          tip: r`Phần còn lại vẫn là tổng: $\frac{5}{7} \cdot \left(\frac{2}{11} + \frac{9}{11}\right) = \frac{5}{7} \cdot 1 = \frac{5}{7}$.`,
        },
      ],
    },
    {
      slug: 'gia-tri-phan-so-cua-so',
      title: 'Tìm giá trị phân số của một số',
      description: r`Tính $\frac{m}{n}$ của số $a$ bằng $a \cdot \frac{m}{n}$.`,
      examplePattern: r`Lớp có $40$ học sinh, trong đó $\frac{3}{8}$ số học sinh là nữ. Lớp có bao nhiêu học sinh nữ?`,
      errors: [
        {
          slug: 'chia-thay-vi-nhan',
          label: 'Chia cho phân số thay vì nhân',
          wrongExample: r`$40 : \frac{3}{8} = \frac{320}{3}$`,
          tip: r`Tìm phân số của một số thì nhân: $40 \cdot \frac{3}{8} = 15$; kết quả phải nhỏ hơn $40$ vì $\frac{3}{8} < 1$.`,
        },
        {
          slug: 'nhan-mau-chia-tu',
          label: 'Nhân với mẫu rồi chia cho tử (đảo ngược)',
          wrongExample: r`$40 \cdot 8 : 3 = \frac{320}{3}$`,
          tip: r`Chia $40$ thành $8$ phần bằng nhau (mỗi phần $5$ bạn) rồi lấy $3$ phần: $15$ bạn.`,
        },
      ],
    },
    {
      slug: 'tim-so-biet-gia-tri-phan-so',
      title: 'Tìm một số biết giá trị một phân số của nó',
      description: r`Tìm số $x$ biết $\frac{m}{n}$ của $x$ bằng $b$: $x = b : \frac{m}{n}$.`,
      examplePattern: r`Bạn An đã đi $\frac{2}{5}$ quãng đường, dài $12$ km. Cả quãng đường dài bao nhiêu ki-lô-mét?`,
      errors: [
        {
          slug: 'nhan-thay-vi-chia',
          label: 'Nhân với phân số thay vì chia',
          wrongExample: r`$12 \cdot \frac{2}{5} = \frac{24}{5}$ km`,
          tip: r`Cả quãng đường phải dài hơn phần $\frac{2}{5}$ của nó; dùng phép chia: $12 : \frac{2}{5} = 30$ km.`,
        },
        {
          slug: 'nham-phan-con-lai',
          label: 'Nhầm phần đã biết với phần còn lại',
          wrongExample: r`Đã đi $\frac{2}{5}$ quãng đường, còn lại $12$ km nên cả quãng đường là $12 : \frac{2}{5} = 30$ km`,
          tip: r`$12$ km ứng với phần còn lại $1 - \frac{2}{5} = \frac{3}{5}$, nên cả quãng đường là $12 : \frac{3}{5} = 20$ km.`,
        },
      ],
    },
  ],
}
