import type { TopicDef } from '../../types'

const r = String.raw

export const daiLuongTiLe: TopicDef = {
  slug: 'dai-luong-ti-le',
  title: 'Đại lượng tỉ lệ thuận, tỉ lệ nghịch',
  skills: [
    {
      slug: 'he-so-ti-le-thuan',
      title: 'Tìm hệ số tỉ lệ của hai đại lượng tỉ lệ thuận',
      description: r`Từ một cặp giá trị tương ứng tìm hệ số $k$ trong $y = kx$; nếu $y$ tỉ lệ thuận với $x$ theo hệ số $k$ thì $x$ tỉ lệ thuận với $y$ theo hệ số $\frac{1}{k}$.`,
      examplePattern: r`$y$ tỉ lệ thuận với $x$, khi $x = 4$ thì $y = -10$. Tìm hệ số tỉ lệ của $y$ đối với $x$ và của $x$ đối với $y$.`,
      errors: [
        {
          slug: 'chia-nguoc',
          label: 'Tính hệ số tỉ lệ bằng x chia cho y',
          wrongExample: r`$k = \frac{x}{y} = \frac{4}{-10} = -\frac{2}{5}$`,
          tip: r`$y = kx$ nên $k = \frac{y}{x} = \frac{-10}{4} = -\frac{5}{2}$.`,
        },
        {
          slug: 'giu-nguyen-he-so-khi-doi-chieu',
          label: 'Giữ nguyên hệ số khi xét x tỉ lệ thuận với y',
          wrongExample: r`$y = -\frac{5}{2}x$ nên $x$ tỉ lệ thuận với $y$ theo hệ số $-\frac{5}{2}$`,
          tip: r`Đổi chiều thì lấy nghịch đảo: $x = -\frac{2}{5}y$, hệ số là $-\frac{2}{5}$.`,
        },
      ],
    },
    {
      slug: 'bang-gia-tri-ti-le-thuan',
      title: 'Điền bảng và nhận biết hai đại lượng tỉ lệ thuận',
      description: r`Kiểm tra thương $\frac{y}{x}$ không đổi để nhận biết tỉ lệ thuận; tìm hệ số từ một cặp giá trị rồi điền các ô còn thiếu.`,
      examplePattern: r`$y$ tỉ lệ thuận với $x$; khi $x = 2$ thì $y = 6$. Điền các giá trị của $y$ khi $x = 5$ và $x = 8$.`,
      errors: [
        {
          slug: 'cong-them-hieu',
          label: 'Điền bảng bằng cách cộng thêm một lượng cố định',
          wrongExample: r`$x$ tăng từ $2$ lên $5$ (thêm $3$) nên $y$ tăng từ $6$ lên $9$`,
          tip: r`Tỉ lệ thuận là gấp cùng số lần: $k = \frac{6}{2} = 3$, nên $y = 3 \cdot 5 = 15$.`,
        },
        {
          slug: 'cung-tang-la-ti-le-thuan',
          label: 'Cho rằng hai đại lượng cùng tăng là tỉ lệ thuận',
          wrongExample: r`Khi $x = 1; 2; 3$ thì $y = 3; 5; 7$, cùng tăng nên $y$ tỉ lệ thuận với $x$`,
          tip: r`Kiểm tra thương $\frac{y}{x}$: $3$; $2{,}5$; $\frac{7}{3}$ không bằng nhau nên không tỉ lệ thuận.`,
        },
      ],
    },
    {
      slug: 'he-so-ti-le-nghich',
      title: 'Tìm hệ số tỉ lệ của hai đại lượng tỉ lệ nghịch',
      description: r`Từ một cặp giá trị tìm hệ số $a$ trong $y = \frac{a}{x}$ (tức $xy = a$); nếu $y$ tỉ lệ nghịch với $x$ theo hệ số $a$ thì $x$ cũng tỉ lệ nghịch với $y$ theo hệ số $a$.`,
      examplePattern: r`$y$ tỉ lệ nghịch với $x$, khi $x = 6$ thì $y = 4$. Tìm hệ số tỉ lệ và tính $y$ khi $x = 8$.`,
      errors: [
        {
          slug: 'dung-thuong-thay-tich',
          label: 'Tìm hệ số tỉ lệ nghịch bằng thương',
          wrongExample: r`$a = \frac{y}{x} = \frac{4}{6} = \frac{2}{3}$`,
          tip: r`Tỉ lệ nghịch thì tích không đổi: $a = xy = 6 \cdot 4 = 24$, nên khi $x = 8$ thì $y = \frac{24}{8} = 3$.`,
        },
        {
          slug: 'nghich-dao-he-so',
          label: 'Lấy nghịch đảo hệ số khi đổi chiều tỉ lệ nghịch',
          wrongExample: r`$y = \frac{24}{x}$ nên $x$ tỉ lệ nghịch với $y$ theo hệ số $\frac{1}{24}$`,
          tip: r`$xy = 24$ cũng có nghĩa $x = \frac{24}{y}$: với tỉ lệ nghịch, hệ số vẫn là $24$.`,
        },
      ],
    },
    {
      slug: 'bang-gia-tri-ti-le-nghich',
      title: 'Điền bảng và nhận biết hai đại lượng tỉ lệ nghịch',
      description: r`Kiểm tra tích $xy$ không đổi để nhận biết tỉ lệ nghịch; điền các giá trị còn thiếu trong bảng.`,
      examplePattern: r`Cho $x = 2; 3; 4$ tương ứng $y = 30; 20; 15$. Hai đại lượng có tỉ lệ nghịch không? Tính $y$ khi $x = 5$.`,
      errors: [
        {
          slug: 'mot-tang-mot-giam',
          label: 'Cho rằng một đại lượng tăng, đại lượng kia giảm là tỉ lệ nghịch',
          wrongExample: r`$x = 1; 2; 3$ tương ứng $y = 10; 8; 6$ nên $y$ tỉ lệ nghịch với $x$`,
          tip: r`Kiểm tra tích: $10$; $16$; $18$ khác nhau nên không tỉ lệ nghịch; cần $xy$ không đổi.`,
        },
        {
          slug: 'tru-deu',
          label: 'Điền bảng tỉ lệ nghịch bằng cách trừ đều',
          wrongExample: r`$y$ giảm từ $30$ xuống $20$ rồi $15$, nên khi $x = 5$ thì $y = 10$`,
          tip: r`Dùng tích không đổi: $xy = 60$, nên $y = \frac{60}{5} = 12$.`,
        },
      ],
    },
    {
      slug: 'toan-ti-le-thuan',
      title: 'Giải bài toán thực tế về đại lượng tỉ lệ thuận',
      description: r`Nhận ra hai đại lượng tỉ lệ thuận (số lượng và thành tiền, thời gian và quãng đường khi vận tốc không đổi) rồi lập tỉ lệ thức hoặc dãy tỉ số để giải.`,
      examplePattern: r`Mua $5$ quyển vở hết $40\,000$ đồng. Hỏi mua $8$ quyển vở cùng loại hết bao nhiêu tiền?`,
      errors: [
        {
          slug: 'giai-nhu-ti-le-nghich',
          label: 'Giải bài toán tỉ lệ thuận như tỉ lệ nghịch',
          wrongExample: r`$5 \cdot 40\,000 = 8 \cdot x \Rightarrow x = 25\,000$ đồng`,
          tip: r`Mua nhiều vở hơn thì tốn nhiều tiền hơn: $\frac{x}{8} = \frac{40\,000}{5}$, nên $x = 64\,000$ đồng.`,
        },
        {
          slug: 'ti-le-thuc-lech',
          label: 'Lập tỉ lệ thức đặt lệch thứ tự đại lượng',
          wrongExample: r`$\frac{5}{40\,000} = \frac{x}{8}$`,
          tip: r`Hai tỉ số phải cùng thứ tự (tiền chia số vở): $\frac{x}{8} = \frac{40\,000}{5}$.`,
        },
      ],
    },
    {
      slug: 'toan-ti-le-nghich',
      title: 'Giải bài toán thực tế về đại lượng tỉ lệ nghịch',
      description: r`Nhận ra hai đại lượng tỉ lệ nghịch (số người và thời gian làm cùng một việc, vận tốc và thời gian trên cùng quãng đường) rồi dùng tích không đổi để giải.`,
      examplePattern: r`$12$ công nhân làm xong một công việc trong $10$ ngày. Hỏi $15$ công nhân (năng suất như nhau) làm xong trong bao nhiêu ngày?`,
      errors: [
        {
          slug: 'giai-nhu-ti-le-thuan',
          label: 'Giải bài toán tỉ lệ nghịch như tỉ lệ thuận',
          wrongExample: r`$\frac{x}{15} = \frac{10}{12} \Rightarrow x = 12{,}5$ ngày`,
          tip: r`Thêm người thì xong sớm hơn: $12 \cdot 10 = 15 \cdot x$, nên $x = 8$ ngày.`,
        },
        {
          slug: 'khong-kiem-tra-hop-li',
          label: 'Không kiểm tra kết quả có hợp lí với thực tế',
          wrongExample: r`Tăng từ $12$ lên $15$ công nhân mà thời gian tăng lên $12{,}5$ ngày`,
          tip: r`Tự hỏi: nhiều người hơn thì xong sớm hay muộn hơn? Kết quả phải ít hơn $10$ ngày.`,
        },
      ],
    },
  ],
}
