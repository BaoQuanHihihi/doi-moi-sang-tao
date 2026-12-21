import type { TopicDef } from '../../types'

const r = String.raw

export const tiLeThuc: TopicDef = {
  slug: 'ti-le-thuc',
  title: 'Tỉ lệ thức và dãy tỉ số bằng nhau',
  skills: [
    {
      slug: 'nhan-biet-ti-le-thuc',
      title: 'Kiểm tra hai tỉ số có lập thành tỉ lệ thức không',
      description: r`Rút gọn hoặc so sánh tích chéo để kiểm tra hai tỉ số $\frac{a}{b}$ và $\frac{c}{d}$ có bằng nhau, tức là lập thành tỉ lệ thức.`,
      examplePattern: r`Các tỉ số $1{,}2 : 3{,}6$ và $\frac{2}{6}$ có lập thành tỉ lệ thức không?`,
      errors: [
        {
          slug: 'so-sanh-hieu-tu-mau',
          label: 'So sánh hiệu giữa mẫu và tử thay vì giá trị tỉ số',
          wrongExample: r`$\frac{2}{3}$ và $\frac{4}{5}$ lập thành tỉ lệ thức vì $3 - 2 = 5 - 4$`,
          tip: r`So tích chéo: $2 \cdot 5 = 10 \neq 3 \cdot 4 = 12$, nên hai tỉ số không bằng nhau.`,
        },
        {
          slug: 'khong-rut-gon-thap-phan',
          label: 'Kết luận vội vì không rút gọn tỉ số có số thập phân',
          wrongExample: r`$1{,}2 : 3{,}6$ và $\frac{2}{6}$ không lập thành tỉ lệ thức vì $1{,}2 \neq 2$`,
          tip: r`Rút gọn từng tỉ số rồi so: $1{,}2 : 3{,}6 = \frac{1}{3}$ và $\frac{2}{6} = \frac{1}{3}$, nên lập thành tỉ lệ thức.`,
        },
      ],
    },
    {
      slug: 'tim-so-hang-chua-biet',
      title: 'Tìm số hạng chưa biết của tỉ lệ thức',
      description: r`Dùng tính chất $\frac{a}{b} = \frac{c}{d} \Rightarrow ad = bc$ để tìm một số hạng chưa biết.`,
      examplePattern: r`Tìm $x$, biết $\frac{x}{15} = \frac{-4}{6}$.`,
      errors: [
        {
          slug: 'nhan-sai-cap',
          label: 'Nhân nhầm cặp số khi dùng tích chéo',
          wrongExample: r`$\frac{x}{15} = \frac{-4}{6} \Rightarrow x \cdot (-4) = 15 \cdot 6$`,
          tip: r`Tích chéo là tử bên này nhân mẫu bên kia: $6x = 15 \cdot (-4)$, nên $x = -10$.`,
        },
        {
          slug: 'mat-dau-am',
          label: 'Đánh mất dấu âm khi tìm x',
          wrongExample: r`$6x = 15 \cdot (-4) \Rightarrow x = 10$`,
          tip: r`$15 \cdot (-4) = -60$ nên $x = -10$; thay lại: $\frac{-10}{15} = -\frac{2}{3} = \frac{-4}{6}$.`,
        },
      ],
    },
    {
      slug: 'lap-ti-le-thuc',
      title: 'Lập các tỉ lệ thức từ đẳng thức ad = bc',
      description: r`Từ đẳng thức $ad = bc$ (các số khác $0$) lập đủ bốn tỉ lệ thức bằng cách đổi chỗ trung tỉ, ngoại tỉ.`,
      examplePattern: r`Lập tất cả các tỉ lệ thức có thể từ đẳng thức $3 \cdot 8 = 4 \cdot 6$.`,
      errors: [
        {
          slug: 'ghep-cung-mot-tich',
          label: 'Đặt hai thừa số của cùng một tích vào một tỉ số',
          wrongExample: r`$3 \cdot 8 = 4 \cdot 6 \Rightarrow \frac{3}{8} = \frac{4}{6}$`,
          tip: r`Hai thừa số của cùng một tích phải nằm chéo nhau: $\frac{3}{4} = \frac{6}{8}$; thử lại bằng tích chéo.`,
        },
        {
          slug: 'thieu-ti-le-thuc',
          label: 'Chỉ lập được một vài tỉ lệ thức',
          wrongExample: r`Từ $3 \cdot 8 = 4 \cdot 6$ chỉ lập được $\frac{3}{4} = \frac{6}{8}$`,
          tip: r`Đổi chỗ trung tỉ, ngoại tỉ để được đủ bốn: $\frac{3}{4} = \frac{6}{8}$, $\frac{3}{6} = \frac{4}{8}$, $\frac{8}{4} = \frac{6}{3}$, $\frac{8}{6} = \frac{4}{3}$.`,
        },
      ],
    },
    {
      slug: 'day-ti-so-bang-nhau',
      title: 'Tìm hai số biết tỉ số và tổng (hiệu) của chúng',
      description: r`Dùng tính chất dãy tỉ số bằng nhau $\frac{x}{a} = \frac{y}{b} = \frac{x + y}{a + b} = \frac{x - y}{a - b}$ để tìm $x$, $y$.`,
      examplePattern: r`Tìm $x$, $y$, biết $\frac{x}{3} = \frac{y}{5}$ và $x + y = 32$.`,
      errors: [
        {
          slug: 'nhan-mau-thay-vi-cong',
          label: 'Cộng tử nhưng lại nhân các mẫu',
          wrongExample: r`$\frac{x}{3} = \frac{y}{5} = \frac{x + y}{3 \cdot 5} = \frac{32}{15}$`,
          tip: r`Tử cộng thì mẫu cũng cộng: $\frac{x + y}{3 + 5} = \frac{32}{8} = 4$.`,
        },
        {
          slug: 'quen-nhan-lai',
          label: 'Tìm được giá trị chung nhưng quên nhân lại để ra x, y',
          wrongExample: r`$\frac{x}{3} = \frac{y}{5} = 4 \Rightarrow x = y = 4$`,
          tip: r`$4$ là giá trị chung của các tỉ số: $x = 4 \cdot 3 = 12$, $y = 4 \cdot 5 = 20$; thử lại $12 + 20 = 32$.`,
        },
        {
          slug: 'hieu-sai-thu-tu',
          label: 'Lấy hiệu các mẫu ngược thứ tự với hiệu các tử',
          wrongExample: r`$\frac{x}{7} = \frac{y}{3}$, $x - y = 12 \Rightarrow \frac{x - y}{3 - 7} = -3$`,
          tip: r`Mẫu phải trừ cùng thứ tự với tử: $\frac{x - y}{7 - 3} = \frac{12}{4} = 3$, nên $x = 21$, $y = 9$.`,
        },
      ],
    },
    {
      slug: 'chia-theo-ti-le',
      title: 'Giải bài toán chia một đại lượng theo tỉ lệ cho trước',
      description: r`Gọi ẩn, lập dãy tỉ số bằng nhau từ điều kiện “tỉ lệ với” rồi dùng tổng (hiệu) để tìm từng phần.`,
      examplePattern: r`Ba lớp trồng được $120$ cây, số cây của các lớp tỉ lệ với $3$; $4$; $5$. Tính số cây mỗi lớp trồng.`,
      errors: [
        {
          slug: 'chia-deu',
          label: 'Chia đều tổng cho số phần',
          wrongExample: r`Mỗi lớp trồng $120 : 3 = 40$ cây`,
          tip: r`“Tỉ lệ với $3$; $4$; $5$” nghĩa là $\frac{a}{3} = \frac{b}{4} = \frac{c}{5} = \frac{120}{12} = 10$, nên lần lượt $30$, $40$, $50$ cây.`,
        },
        {
          slug: 'lap-ti-so-nguoc',
          label: 'Lập tỉ số ngược nên không dùng được tổng',
          wrongExample: r`$\frac{3}{a} = \frac{4}{b} = \frac{5}{c} = \frac{3 + 4 + 5}{120}$`,
          tip: r`Đặt đại lượng cần tìm ở tử: $\frac{a}{3} = \frac{b}{4} = \frac{c}{5} = \frac{a + b + c}{3 + 4 + 5}$.`,
        },
      ],
    },
  ],
}
