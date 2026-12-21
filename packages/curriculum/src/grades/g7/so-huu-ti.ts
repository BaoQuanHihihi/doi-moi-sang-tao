import type { TopicDef } from '../../types'

const r = String.raw

export const soHuuTi: TopicDef = {
  slug: 'so-huu-ti',
  title: 'Số hữu tỉ',
  skills: [
    {
      slug: 'bieu-dien-so-sanh',
      title: 'Nhận biết, biểu diễn và so sánh số hữu tỉ',
      description: r`Nhận biết số hữu tỉ, biểu diễn trên trục số, so sánh hai số hữu tỉ bằng cách viết cùng dạng phân số hoặc số thập phân.`,
      examplePattern: r`So sánh $-0{,}75$ và $-\frac{4}{5}$.`,
      errors: [
        {
          slug: 'so-sanh-khac-dang',
          label: 'So sánh khi hai số chưa đưa về cùng dạng',
          wrongExample: r`$-0{,}75 < -\frac{4}{5}$ vì $75 > 4$`,
          tip: r`Đưa về cùng dạng: $-\frac{4}{5} = -0{,}8 < -0{,}75$.`,
        },
        {
          slug: 'khong-nhan-ra-so-huu-ti',
          label: 'Không nhận ra số nguyên, số thập phân cũng là số hữu tỉ',
          wrongExample: r`$-3$ và $0{,}5$ không phải số hữu tỉ vì không viết dạng phân số`,
          tip: r`Số viết được dạng $\frac{a}{b}$ ($a, b$ nguyên, $b \neq 0$) là số hữu tỉ: $-3 = \frac{-3}{1}$, $0{,}5 = \frac{1}{2}$.`,
        },
      ],
    },
    {
      slug: 'cong-tru',
      title: 'Cộng, trừ số hữu tỉ',
      description: r`Cộng, trừ số hữu tỉ bằng cách đưa về cùng dạng phân số hoặc số thập phân; dùng tính chất giao hoán, kết hợp để tính nhanh.`,
      examplePattern: r`Tính $-0{,}4 + \frac{3}{5} - \left(-\frac{1}{2}\right)$.`,
      errors: [
        {
          slug: 'tron-dang-so',
          label: 'Cộng thẳng số thập phân với phân số khi chưa đổi cùng dạng',
          wrongExample: r`$0{,}4 + \frac{3}{5} = \frac{3{,}4}{5}$`,
          tip: r`Đổi cùng một dạng trước: $0{,}4 = \frac{2}{5}$, nên $\frac{2}{5} + \frac{3}{5} = 1$.`,
        },
        {
          slug: 'tru-so-am-khong-doi-dau',
          label: 'Trừ số âm mà không đổi dấu',
          wrongExample: r`$\frac{1}{3} - \left(-\frac{1}{2}\right) = \frac{1}{3} - \frac{1}{2}$`,
          tip: r`Trừ đi một số âm là cộng với số đối của nó: $\frac{1}{3} + \frac{1}{2} = \frac{5}{6}$.`,
        },
      ],
    },
    {
      slug: 'nhan-chia',
      title: 'Nhân, chia số hữu tỉ',
      description: r`Nhân, chia số hữu tỉ (phân số, số thập phân, hỗn số) theo quy tắc dấu; chia cho một số là nhân với số nghịch đảo.`,
      examplePattern: r`Tính $-1{,}2 \cdot \frac{5}{6}$; $\left(-\frac{3}{4}\right) : 1\frac{1}{2}$.`,
      errors: [
        {
          slug: 'chia-hon-so-tung-phan',
          label: 'Chia cho hỗn số theo từng phần nguyên và phân số',
          wrongExample: r`$\frac{3}{4} : 1\frac{1}{2} = \frac{3}{4} : 1 + \frac{3}{4} : \frac{1}{2}$`,
          tip: r`Đổi hỗn số ra phân số trước: $1\frac{1}{2} = \frac{3}{2}$, nên $\frac{3}{4} \cdot \frac{2}{3} = \frac{1}{2}$.`,
        },
        {
          slug: 'sai-dau-tich-thuong',
          label: 'Sai dấu của tích, thương',
          wrongExample: r`$\left(-\frac{3}{4}\right) : \frac{3}{2} = \frac{1}{2}$`,
          tip: r`Xét dấu trước: khác dấu thì kết quả âm, $\left(-\frac{3}{4}\right) : \frac{3}{2} = -\frac{1}{2}$.`,
        },
      ],
    },
    {
      slug: 'luy-thua',
      title: 'Tính lũy thừa của số hữu tỉ và áp dụng quy tắc lũy thừa',
      description: r`Tính lũy thừa với số mũ tự nhiên của số hữu tỉ; nhân, chia hai lũy thừa cùng cơ số; lũy thừa của lũy thừa $\left(x^m\right)^n = x^{m \cdot n}$.`,
      examplePattern: r`Tính $\left(-\frac{2}{3}\right)^3$; viết $\left(0{,}5^2\right)^3 \cdot 0{,}5$ dưới dạng một lũy thừa.`,
      errors: [
        {
          slug: 'luy-thua-chi-tu',
          label: 'Chỉ nâng lũy thừa tử số của phân số',
          wrongExample: r`$\left(\frac{2}{3}\right)^3 = \frac{8}{3}$`,
          tip: r`Nâng lũy thừa cả tử và mẫu: $\left(\frac{2}{3}\right)^3 = \frac{2^3}{3^3} = \frac{8}{27}$.`,
        },
        {
          slug: 'dau-luy-thua-so-am',
          label: 'Sai dấu khi nâng số âm lên lũy thừa',
          wrongExample: r`$\left(-\frac{2}{3}\right)^3 = \frac{8}{27}$`,
          tip: r`Số mũ lẻ giữ dấu âm, số mũ chẵn cho kết quả dương: $\left(-\frac{2}{3}\right)^3 = -\frac{8}{27}$.`,
        },
        {
          slug: 'luy-thua-cua-luy-thua',
          label: 'Cộng số mũ khi tính lũy thừa của lũy thừa',
          wrongExample: r`$\left(0{,}5^2\right)^3 = 0{,}5^5$`,
          tip: r`Viết ra $0{,}5^2 \cdot 0{,}5^2 \cdot 0{,}5^2 = 0{,}5^6$: lũy thừa của lũy thừa thì nhân số mũ.`,
        },
      ],
    },
    {
      slug: 'thu-tu-phep-tinh',
      title: 'Tính giá trị biểu thức số hữu tỉ theo đúng thứ tự',
      description: r`Tính biểu thức có lũy thừa, nhân chia, cộng trừ và dấu ngoặc với số hữu tỉ; bỏ ngoặc đúng quy tắc.`,
      examplePattern: r`Tính $\frac{1}{2} - \left(-\frac{1}{2}\right)^2 : \frac{3}{4}$.`,
      errors: [
        {
          slug: 'tru-truoc-chia',
          label: 'Thực hiện phép trừ trước phép chia',
          wrongExample: r`$\frac{1}{2} - \frac{1}{4} : \frac{3}{4} = \frac{1}{4} : \frac{3}{4} = \frac{1}{3}$`,
          tip: r`Lũy thừa, rồi chia, rồi mới trừ: $\frac{1}{4} : \frac{3}{4} = \frac{1}{3}$, nên kết quả là $\frac{1}{2} - \frac{1}{3} = \frac{1}{6}$.`,
        },
        {
          slug: 'bo-ngoac-sai',
          label: 'Bỏ ngoặc có dấu trừ đằng trước mà không đổi dấu',
          wrongExample: r`$\frac{3}{4} - \left(\frac{1}{4} - \frac{1}{2}\right) = \frac{3}{4} - \frac{1}{4} - \frac{1}{2}$`,
          tip: r`Dấu trừ trước ngoặc đổi dấu mọi số hạng: $\frac{3}{4} - \frac{1}{4} + \frac{1}{2} = 1$.`,
        },
      ],
    },
    {
      slug: 'quy-tac-chuyen-ve',
      title: 'Tìm x bằng quy tắc chuyển vế',
      description: r`Tìm $x$ trong đẳng thức với số hữu tỉ bằng quy tắc chuyển vế (đổi dấu số hạng) và phép tính ngược.`,
      examplePattern: r`Tìm $x$, biết $\frac{2}{3}x - \frac{1}{2} = \frac{5}{6}$.`,
      errors: [
        {
          slug: 'chuyen-ve-khong-doi-dau',
          label: 'Chuyển vế mà không đổi dấu',
          wrongExample: r`$\frac{2}{3}x - \frac{1}{2} = \frac{5}{6} \Rightarrow \frac{2}{3}x = \frac{5}{6} - \frac{1}{2}$`,
          tip: r`Chuyển một số hạng sang vế kia phải đổi dấu: $\frac{2}{3}x = \frac{5}{6} + \frac{1}{2} = \frac{4}{3}$.`,
        },
        {
          slug: 'nhan-thay-vi-chia-he-so',
          label: 'Nhân với hệ số thay vì chia để tìm x',
          wrongExample: r`$\frac{2}{3}x = \frac{4}{3} \Rightarrow x = \frac{4}{3} \cdot \frac{2}{3} = \frac{8}{9}$`,
          tip: r`Muốn tìm $x$ thì chia cho hệ số: $x = \frac{4}{3} : \frac{2}{3} = 2$; thay lại để kiểm tra.`,
        },
      ],
    },
    {
      slug: 'toan-thuc-te',
      title: 'Giải bài toán thực tế với số hữu tỉ và phần trăm',
      description: r`Giải bài toán thực tế có phân số, số thập phân, phần trăm (giảm giá liên tiếp, chia phần, lãi suất).`,
      examplePattern: r`Một món hàng giá $400\,000$ đồng được giảm $10\%$, sau đó giảm tiếp $5\%$ trên giá mới. Giá cuối cùng là bao nhiêu?`,
      errors: [
        {
          slug: 'cong-phan-tram-lien-tiep',
          label: 'Cộng hai lần giảm giá liên tiếp',
          wrongExample: r`Giảm $10\% + 5\% = 15\%$ nên giá cuối là $340\,000$ đồng`,
          tip: r`Lần giảm thứ hai tính trên giá mới: $400\,000 \cdot 0{,}9 = 360\,000$; $360\,000 \cdot 0{,}95 = 342\,000$ đồng.`,
        },
        {
          slug: 'lay-phan-giam-lam-gia',
          label: 'Lấy phần được giảm làm giá phải trả',
          wrongExample: r`$400\,000 \cdot 10\% = 40\,000$ đồng là giá sau khi giảm`,
          tip: r`Giảm $10\%$ thì còn $90\%$: nhân với $0{,}9$ để ra giá phải trả.`,
        },
      ],
    },
  ],
}
